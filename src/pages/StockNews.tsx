import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, Input, Button, List, Typography, message } from 'antd';
import { getApiErrorMessage } from '../utils/error';
import { SearchOutlined } from '@ant-design/icons';
import { stockApi } from '../api/stock';
import type { NewsItem } from '../types/api';

const { Title, Text } = Typography;

function stripHtml(html: string) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent ?? tmp.innerText ?? html;
}

export default function StockNews() {
  const [keyword, setKeyword] = useState('');
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [stockLabel, setStockLabel] = useState('');

  const mutation = useMutation({
    mutationFn: (k: string) => stockApi.getNews(k),
    onSuccess: (res) => {
      setNewsList(res.data.news ?? []);
      setStockLabel(
        res.data.stock
          ? `${res.data.stock.name} (${res.data.stock.code})`
          : ''
      );
    },
    onError: (err) => {
      message.error(getApiErrorMessage(err, '뉴스 조회 실패'));
    },
  });

  const handleSearch = () => {
    if (!keyword.trim()) {
      message.warning('종목명 또는 종목코드를 입력하세요.');
      return;
    }
    mutation.mutate(keyword.trim());
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        종목 뉴스
      </Title>
      <Card>
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <Input
            placeholder="종목명 또는 종목코드 (예: 삼성전자, 005930)"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={handleSearch}
            style={{ maxWidth: 320 }}
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            loading={mutation.isPending}
            onClick={handleSearch}
          >
            뉴스 검색
          </Button>
        </div>
        {stockLabel && (
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            검색: {stockLabel}
          </Text>
        )}
        <List
          itemLayout="vertical"
          dataSource={newsList}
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
      </Card>
    </div>
  );
}
