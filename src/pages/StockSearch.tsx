import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, Input, Button, Table, Typography, message } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { stockApi } from '../api/stock';
import type { StockCode, StockPriceItem } from '../types/api';
import { getApiErrorMessage } from '../utils/error';

const { Title, Text } = Typography;

export default function StockSearch() {
  const [keyword, setKeyword] = useState('');
  const [result, setResult] = useState<{
    stock: StockCode;
    prices: StockPriceItem[];
  } | null>(null);

  const mutation = useMutation({
    mutationFn: (k: string) => stockApi.search(k),
    onSuccess: (res) => {
      setResult({
        stock: res.data.stock,
        prices: res.data.prices ?? [],
      });
    },
    onError: (err) => {
      message.error(getApiErrorMessage(err, '종목 검색 실패'));
    },
  });

  const handleSearch = () => {
    if (!keyword.trim()) {
      message.warning('종목명을 입력하세요.');
      return;
    }
    mutation.mutate(keyword.trim());
  };

  const columns = [
    { title: '날짜', dataIndex: 'date', key: 'date', width: 120 },
    {
      title: '시가',
      dataIndex: 'open',
      key: 'open',
      render: (v: number) => v?.toLocaleString(),
    },
    {
      title: '종가',
      dataIndex: 'close',
      key: 'close',
      render: (v: number) => v?.toLocaleString(),
    },
    {
      title: '고가',
      dataIndex: 'high',
      key: 'high',
      render: (v: number) => v?.toLocaleString(),
    },
    {
      title: '저가',
      dataIndex: 'low',
      key: 'low',
      render: (v: number) => v?.toLocaleString(),
    },
    {
      title: '거래량',
      dataIndex: 'volume',
      key: 'volume',
      render: (v: number | string) =>
        typeof v === 'number' ? v.toLocaleString() : Number(v || 0)?.toLocaleString(),
    },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        종목 검색
      </Title>
      <Card>
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <Input
            placeholder="종목명 정확히 입력 (예: 삼성전자)"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={handleSearch}
            style={{ maxWidth: 280 }}
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            loading={mutation.isPending}
            onClick={handleSearch}
          >
            검색
          </Button>
        </div>
        {result && (
          <>
            <div style={{ marginBottom: 16 }}>
              <Text strong>
                {result.stock.name} ({result.stock.code})
                {result.stock.marketType && (
                  <Text type="secondary" style={{ marginLeft: 8, fontSize: 12 }}>
                    {result.stock.marketType}
                  </Text>
                )}
              </Text>
            </div>
            <Table
              dataSource={result.prices}
              columns={columns}
              rowKey={(r) => r.id ?? r.date}
              pagination={{ pageSize: 10 }}
              size="small"
            />
          </>
        )}
      </Card>
    </div>
  );
}
