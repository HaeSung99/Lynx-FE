import { forwardRef, useCallback, useEffect, useRef, useImperativeHandle, useState } from 'react';
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
} from 'lightweight-charts';
import type { DailyPrice, StockPriceItem } from '../types/api';

type PriceData = DailyPrice | StockPriceItem;

const ZOOM_FACTOR = 1.2;

export interface CandlestickChartZoomHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
}

interface CandlestickChartProps {
  data: PriceData[];
  height?: number;
  /** 상승: 빨강, 하락: 파랑 (한국 관례) */
  upColor?: string;
  downColor?: string;
  showBollinger?: boolean;
  showMA?: boolean;
}

const CandlestickChart = forwardRef<CandlestickChartZoomHandle, CandlestickChartProps>(
  function CandlestickChart(
    {
      data,
      height = 280,
      upColor = '#ef5350',
      downColor = '#2196f3',
      showBollinger = false,
      showMA = false,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
    const bbSeriesRef = useRef<ISeriesApi<'Line'>[]>([]);
    const maSeriesRef = useRef<ISeriesApi<'Line'>[]>([]);
    const dataRef = useRef<PriceData[]>([]);
    const [tooltip, setTooltip] = useState<{
      visible: boolean;
      x: number;
      y: number;
      row: PriceData | null;
    }>({ visible: false, x: 0, y: 0, row: null });

    const zoomIn = useCallback(() => {
      const chart = chartRef.current;
      if (!chart) return;
      const range = chart.timeScale().getVisibleLogicalRange();
      if (!range) return;
      const center = (range.from + range.to) / 2;
      const span = (range.to - range.from) / ZOOM_FACTOR;
      chart.timeScale().setVisibleLogicalRange({
        from: center - span / 2,
        to: center + span / 2,
      });
    }, []);

    const zoomOut = useCallback(() => {
      const chart = chartRef.current;
      if (!chart) return;
      const range = chart.timeScale().getVisibleLogicalRange();
      if (!range) return;
      const center = (range.from + range.to) / 2;
      const span = (range.to - range.from) * ZOOM_FACTOR;
      chart.timeScale().setVisibleLogicalRange({
        from: center - span / 2,
        to: center + span / 2,
      });
    }, []);

    const resetZoom = useCallback(() => {
      chartRef.current?.timeScale().resetTimeScale();
    }, []);

    useImperativeHandle(ref, () => ({
      zoomIn,
      zoomOut,
      resetZoom,
    }));

    useEffect(() => {
      if (!containerRef.current || !data.length) return;

      const chart = createChart(containerRef.current, {
        width: containerRef.current.clientWidth,
        height,
        layout: {
          background: { color: '#ffffff' },
          textColor: '#333',
        },
        grid: {
          vertLines: { color: '#f0f0f0' },
          horzLines: { color: '#f0f0f0' },
        },
        rightPriceScale: {
          borderColor: '#e0e0e0',
          scaleMargins: { top: 0.1, bottom: 0.2 },
        },
        timeScale: {
          borderColor: '#e0e0e0',
          timeVisible: true,
          secondsVisible: false,
        },
        handleScale: {
          mouseWheel: false,
          pinch: false,
        },
      });

      const candlestickSeries = chart.addSeries(CandlestickSeries, {
        upColor,
        downColor,
        borderUpColor: upColor,
        borderDownColor: downColor,
      });

      chartRef.current = chart;
      seriesRef.current = candlestickSeries;

      const timeToDateStr = (t: MouseEventParams['time']): string => {
        if (t == null) return '';
        if (typeof t === 'string') return t.slice(0, 10);
        if (typeof t === 'number') return new Date(t * 1000).toISOString().slice(0, 10);
        if (typeof t === 'object' && 'year' in t && 'month' in t && 'day' in t) {
          return `${t.year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`;
        }
        return '';
      };

      const handleCrosshairMove = (param: MouseEventParams) => {
        if (!param.point || param.time === undefined) {
          setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
          return;
        }
        const sorted = [...(dataRef.current || [])].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        const timeStr = timeToDateStr(param.time);
        const row = sorted.find((d) => {
          const dStr = typeof d.date === 'string' ? d.date.slice(0, 10) : '';
          return dStr === timeStr;
        }) ?? null;
        setTooltip({
          visible: true,
          x: param.point.x,
          y: param.point.y,
          row,
        });
      };

      chart.subscribeCrosshairMove(handleCrosshairMove);

      return () => {
        chart.unsubscribeCrosshairMove(handleCrosshairMove);
        chart.remove();
        chartRef.current = null;
        seriesRef.current = null;
        bbSeriesRef.current = [];
        maSeriesRef.current = [];
      };
    }, [height, upColor, downColor]);

    useEffect(() => {
      dataRef.current = data;
    }, [data]);

    useEffect(() => {
      if (!seriesRef.current || !data.length) return;

      const sorted = [...data].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      const candleData = sorted.map((d) => {
        const dateStr = typeof d.date === 'string' ? d.date : '';
        const ymd = dateStr.slice(0, 10);
        const open = Number(d.open) ?? 0;
        const high = Number(d.high) ?? 0;
        const low = Number(d.low) ?? 0;
        const close = Number(d.close) ?? 0;

        return {
          time: (ymd || '1970-01-01') as unknown as string,
          open,
          high,
          low,
          close,
        };
      });

      seriesRef.current.setData(candleData);
    }, [data]);

    // 볼린저 밴드 / 이동평균선 라인 시리즈
    useEffect(() => {
      const chart = chartRef.current;
      if (!chart || !seriesRef.current || !data.length) return;

      const sorted = [...data].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      const toLineData = (key: 'bbUpper' | 'bbMiddle' | 'bbLower' | 'ma5' | 'ma20' | 'ma60') =>
        sorted
          .filter((d) => d[key] != null && !Number.isNaN(Number(d[key])))
          .map((d) => {
            const dateStr = typeof d.date === 'string' ? d.date : '';
            const ymd = dateStr.slice(0, 10) || '1970-01-01';
            return { time: ymd as unknown as string, value: Number(d[key]) };
          });

      // 볼린저 밴드
      bbSeriesRef.current.forEach((s) => chart.removeSeries(s));
      bbSeriesRef.current = [];
      if (showBollinger) {
        const hasBB = sorted.some((d) => d.bbUpper != null || d.bbMiddle != null || d.bbLower != null);
        if (hasBB) {
          const overlayOpts = {
            priceScaleId: 'right' as const,
            lastValueVisible: false,
            priceLineVisible: false,
            autoscaleInfoProvider: () => null,
          };
          const bbUpper = chart.addSeries(LineSeries, {
            color: '#eb2f96',
            lineWidth: 2,
            ...overlayOpts,
          });
          const bbMiddle = chart.addSeries(LineSeries, {
            color: '#1890ff',
            lineWidth: 2,
            ...overlayOpts,
          });
          const bbLower = chart.addSeries(LineSeries, {
            color: '#13c2c2',
            lineWidth: 2,
            ...overlayOpts,
          });
          bbUpper.setData(toLineData('bbUpper'));
          bbMiddle.setData(toLineData('bbMiddle'));
          bbLower.setData(toLineData('bbLower'));
          bbSeriesRef.current = [bbUpper, bbMiddle, bbLower];
        }
      }

      // 이동평균선
      maSeriesRef.current.forEach((s) => chart.removeSeries(s));
      maSeriesRef.current = [];
      if (showMA) {
        const hasMA = sorted.some((d) => d.ma5 != null || d.ma20 != null || d.ma60 != null);
        if (hasMA) {
          const colors = ['#fa8c16', '#1890ff', '#52c41a'];
          const keys: ('ma5' | 'ma20' | 'ma60')[] = ['ma5', 'ma20', 'ma60'];
          keys.forEach((key, i) => {
            const lineData = toLineData(key);
            if (lineData.length > 0) {
              const s = chart.addSeries(LineSeries, {
                color: colors[i],
                lineWidth: 2,
                priceScaleId: 'right',
                lastValueVisible: false,
                priceLineVisible: false,
                autoscaleInfoProvider: () => null,
              });
              s.setData(lineData);
              maSeriesRef.current.push(s);
            }
          });
        }
      }
    }, [data, showBollinger, showMA]);

    useEffect(() => {
      const handleResize = () => {
        if (containerRef.current && chartRef.current) {
          chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
        }
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    if (!data.length) return null;

    const fmt = (v: number | undefined) =>
      v != null && !Number.isNaN(v) ? v.toLocaleString(undefined, { maximumFractionDigits: 0 }) : '-';

    return (
      <div style={{ position: 'relative', width: '100%' }}>
        <div ref={containerRef} style={{ width: '100%' }} />
        {tooltip.visible && tooltip.row && (
          <div
            style={{
              position: 'absolute',
              left: Math.min(tooltip.x + 12, (containerRef.current?.clientWidth ?? 300) - 180),
              top: tooltip.y + 12,
              zIndex: 20,
              background: 'rgba(255,255,255,0.96)',
              border: '1px solid #e0e0e0',
              borderRadius: 8,
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              padding: '10px 12px',
              fontSize: 12,
              minWidth: 140,
              pointerEvents: 'none',
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 8, color: '#333' }}>
              {typeof tooltip.row.date === 'string' ? tooltip.row.date.slice(0, 10) : '-'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: '#888' }}>저가</span>
                <span>{fmt(Number(tooltip.row.low))}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: '#888' }}>시작가</span>
                <span>{fmt(Number(tooltip.row.open))}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: '#888' }}>마감가</span>
                <span>{fmt(Number(tooltip.row.close))}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: '#888' }}>고가</span>
                <span>{fmt(Number(tooltip.row.high))}</span>
              </div>
              {showMA && (
                <>
                  <div style={{ borderTop: '1px solid #eee', marginTop: 4, paddingTop: 4 }}>
                    <div style={{ color: '#888', marginBottom: 4, fontSize: 11 }}>이동평균선</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                      <span style={{ color: '#fa8c16' }}>MA5</span>
                      <span>{fmt(Number(tooltip.row.ma5))}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                      <span style={{ color: '#1890ff' }}>MA20</span>
                      <span>{fmt(Number(tooltip.row.ma20))}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                      <span style={{ color: '#52c41a' }}>MA60</span>
                      <span>{fmt(Number(tooltip.row.ma60))}</span>
                    </div>
                  </div>
                </>
              )}
              {showBollinger && (
                <>
                  <div style={{ borderTop: '1px solid #eee', marginTop: 4, paddingTop: 4 }}>
                    <div style={{ color: '#888', marginBottom: 4, fontSize: 11 }}>볼린저 밴드</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                      <span style={{ color: '#eb2f96' }}>상단</span>
                      <span>{fmt(Number(tooltip.row.bbUpper))}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                      <span style={{ color: '#1890ff' }}>중간</span>
                      <span>{fmt(Number(tooltip.row.bbMiddle))}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                      <span style={{ color: '#13c2c2' }}>하단</span>
                      <span>{fmt(Number(tooltip.row.bbLower))}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);

export default CandlestickChart;
