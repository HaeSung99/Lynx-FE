import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useHome } from '../context/HomeContext';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Card,
  Col,
  Row,
  Button,
  List,
  Typography,
  message,
  Spin,
  Switch,
  Space,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { stockApi } from '../api/stock';
import StockChart from '../components/StockChart';
import IndicatorChart from '../components/IndicatorChart';
import { getApiErrorMessage } from '../utils/error';
import type {
  StockCode,
  StockPriceItem,
  NewsItem,
  DashboardStock,
} from '../types/api';

const { Title, Text } = Typography;

function stripHtml(html: string) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent ?? tmp.innerText ?? html;
}

function formatTradingAmount(n: number) {
  if (n >= 1e12) return `${(n / 1e12).toFixed(1)}조`;
  if (n >= 1e8) return `${(n / 1e8).toFixed(0)}억`;
  if (n >= 1e4) return `${(n / 1e4).toFixed(0)}만`;
  return n.toLocaleString();
}

type DetailData = {
  stock: StockCode;
  prices: StockPriceItem[];
  news: NewsItem[];
};

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { homeKey } = useHome();
  const q = searchParams.get('q');
  const [detail, setDetail] = useState<DetailData | null>(null);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showMA, setShowMA] = useState(false);
  const chartZoomRef = useRef<{ zoomIn: () => void; zoomOut: () => void; resetZoom: () => void } | null>(null);

  // TOP 9 (거래대금 기준) - 기본 대시보드
  const { data: dashboardData, isLoading: top9Loading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const res = await stockApi.getDashboard();
      return res.data;
    },
  });

  // 검색 시 상세 조회
  const searchMutation = useMutation({
    mutationFn: async (k: string) => {
      const [searchRes, newsRes] = await Promise.all([
        stockApi.search(k),
        stockApi.getNews(k),
      ]);
      return {
        stock: searchRes.data.stock,
        prices: searchRes.data.prices ?? [],
        news: newsRes.data.news ?? [],
      };
    },
    onSuccess: (data) => {
      setDetail(data);
    },
    onError: (err) => {
      message.error(getApiErrorMessage(err, '종목 조회 실패'));
    },
  });

  useEffect(() => {
    if (q?.trim()) {
      searchMutation.mutate(q.trim());
    } else {
      setDetail(null);
    }
  }, [q]);

  const isFirstHomeMount = useRef(true);
  useEffect(() => {
    if (isFirstHomeMount.current) {
      isFirstHomeMount.current = false;
      return;
    }
    setDetail(null);
  }, [homeKey]);

  // TOP 9 카드 클릭 → 상세로 이동 (대시보드 데이터 + 뉴스만 추가 조회)
  const handleSelectStock = async (stock: DashboardStock) => {
    setDetail({
      stock: {
        code: stock.code,
        name: stock.name,
        marketType: '',
      },
      prices: stock.dailyPrices as StockPriceItem[],
      news: [],
    });
    try {
      const newsRes = await stockApi.getNews(stock.name);
      setDetail((prev) =>
        prev ? { ...prev, news: newsRes.data.news ?? [] } : null
      );
    } catch {
      // 뉴스 실패해도 차트는 표시
    }
  };

  const goBack = () => {
    setDetail(null);
    setSearchParams({});
  };

  const prices = detail?.prices ?? [];
  const hasMacdRsi = prices.some(
    (p) => p.macd != null || p.rsi != null
  );

  return (
    <div>
      {/* 상세 화면 (검색 또는 TOP9 클릭 시) */}
      {detail && (
        <>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={goBack}
            style={{ marginBottom: 16 }}
          >
            목록으로
          </Button>
          <Row gutter={24}>
            <Col xs={24} lg={16}>
              <Card
                title={
                  <span>
                    {detail.stock.name}{' '}
                    <Text type="secondary" style={{ fontSize: 14 }}>
                      {detail.stock.code}
                      {detail.stock.marketType && ` · ${detail.stock.marketType}`}
                    </Text>
                  </span>
                }
                style={{ marginBottom: 24 }}
              >
                {prices.length > 0 ? (
                  <>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 12,
                        marginBottom: 16,
                      }}
                    >
                      <Title level={5} style={{ margin: 0 }}>
                        주가 차트
                      </Title>
                      <Space size="middle" wrap>
                        <Space>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            볼린저 밴드
                          </Text>
                          <Switch
                            size="small"
                            checked={showBollinger}
                            onChange={setShowBollinger}
                          />
                        </Space>
                        <Space>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            이동평균선
                          </Text>
                          <Switch
                            size="small"
                            checked={showMA}
                            onChange={setShowMA}
                          />
                        </Space>
                        <Space>
                          <Button
                            size="small"
                            onClick={() => chartZoomRef.current?.zoomIn()}
                          >
                            +
                          </Button>
                          <Button
                            size="small"
                            onClick={() => chartZoomRef.current?.zoomOut()}
                          >
                            −
                          </Button>
                          <Button
                            size="small"
                            onClick={() => chartZoomRef.current?.resetZoom()}
                            aria-label="리셋"
                          >
                            🔄
                          </Button>
                        </Space>
                      </Space>
                    </div>
                    <StockChart
                      ref={chartZoomRef}
                      data={prices}
                      height={280}
                      showBollinger={showBollinger}
                      showMA={showMA}
                    />
                  </>
                ) : (
                  <Text type="secondary">일봉 데이터 없음</Text>
                )}
              </Card>

              {hasMacdRsi && prices.length > 0 && (
                <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                  {prices.some((p) => p.macd != null) && (
                    <Col xs={24} md={12}>
                      <Card title="MACD" size="small">
                        <IndicatorChart
                          data={prices}
                          lines={[
                            { key: 'macd', color: '#1890ff', name: 'MACD' },
                            {
                              key: 'macdSignal',
                              color: '#ff7a45',
                              name: 'Signal',
                            },
                            {
                              key: 'macdHistogram',
                              color: '#52c41a',
                              name: 'Histogram',
                            },
                          ]}
                          height={180}
                        />
                      </Card>
                    </Col>
                  )}
                  {prices.some((p) => p.rsi != null) && (
                    <Col xs={24} md={12}>
                      <Card title="RSI" size="small">
                        <IndicatorChart
                          data={prices}
                          lines={[
                            { key: 'rsi', color: '#722ed1', name: 'RSI' },
                          ]}
                          height={180}
                        />
                      </Card>
                    </Col>
                  )}
                </Row>
              )}

              <Card title="종목 뉴스">
                {detail.news.length > 0 ? (
                  <List
                    itemLayout="vertical"
                    dataSource={detail.news}
                    renderItem={(item) => (
                      <List.Item>
                        <List.Item.Meta
                          title={
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ fontSize: 14 }}
                            >
                              {stripHtml(item.title)}
                            </a>
                          }
                          description={
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {stripHtml(item.description)}
                            </Text>
                          }
                        />
                      </List.Item>
                    )}
                  />
                ) : (
                  <Text type="secondary">뉴스가 없습니다.</Text>
                )}
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              <Card
                title="AI 예측"
                style={{
                  minHeight: 400,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    minHeight: 360,
                    border: '2px dashed #d9d9d9',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#fafafa',
                  }}
                >
                  <Text type="secondary">
                    AI 예측 차트 영역 (추후 연동 예정)
                  </Text>
                </div>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* TOP 9 (기본 대시보드) */}
      {!detail && (
        <>
          {top9Loading ? (
            <div style={{ textAlign: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : (
            <>
              <Title level={4} style={{ marginBottom: 24 }}>
                거래대금 TOP 9 (최근 7일)
              </Title>
              <Row gutter={[16, 16]}>
                {(dashboardData?.stocks ?? []).map((stock) => (
                  <Col xs={24} sm={12} lg={8} key={stock.code}>
                    <Card
                      hoverable
                      onClick={() => handleSelectStock(stock)}
                      style={{ cursor: 'pointer' }}
                      title={
                        <span>
                          {stock.name}{' '}
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {stock.code}
                          </Text>
                        </span>
                      }
                      extra={
                        <Text strong>
                          {formatTradingAmount(stock.tradingAmount)}
                        </Text>
                      }
                    >
                      {stock.dailyPrices?.length > 0 ? (
                        <StockChart
                          data={stock.dailyPrices}
                          height={280}
                        />
                      ) : (
                        <Text type="secondary">일봉 데이터 없음</Text>
                      )}
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          )}
        </>
      )}
    </div>
  );
}
