import { forwardRef, useImperativeHandle, useRef } from 'react';
import CandlestickChart from './CandlestickChart';
import type { DailyPrice, StockPriceItem } from '../types/api';

type PriceData = DailyPrice | StockPriceItem;

export interface StockChartZoomHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
}

interface StockChartProps {
  data: PriceData[];
  height?: number;
  showBollinger?: boolean;
  showMA?: boolean;
}

const StockChart = forwardRef<StockChartZoomHandle, StockChartProps>(function StockChart(
  { data, height = 200, showBollinger = false, showMA = false },
  ref
) {
  const candlestickRef = useRef<StockChartZoomHandle | null>(null);

  useImperativeHandle(ref, () => ({
    zoomIn: () => candlestickRef.current?.zoomIn(),
    zoomOut: () => candlestickRef.current?.zoomOut(),
    resetZoom: () => candlestickRef.current?.resetZoom(),
  }));

  return (
    <CandlestickChart
      ref={candlestickRef}
      data={data}
      height={height}
      showBollinger={showBollinger}
      showMA={showMA}
    />
  );
});

export default StockChart;
