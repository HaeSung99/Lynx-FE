import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useHome } from '../context/HomeContext';
import { Layout, Input, Button } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import StagingBanner from './StagingBanner';

const { Header, Content } = Layout;

export default function AppLayout({
  children,
  isAuthenticated,
  onLogout,
}: {
  children: React.ReactNode;
  isAuthenticated: boolean;
  onLogout: () => void;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { goHome } = useHome();
  const [inputValue, setInputValue] = useState(searchParams.get('q') ?? '');

  useEffect(() => {
    setInputValue(searchParams.get('q') ?? '');
  }, [searchParams]);

  const handleSearch = () => {
    const q = inputValue.trim();
    if (q) {
      setSearchParams({ q });
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <StagingBanner />
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          background: '#001529',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontWeight: 600,
            fontSize: 18,
            color: '#fff',
            cursor: 'pointer',
          }}
          onClick={() => {
            setSearchParams({});
            navigate('/', { replace: true });
            goHome();
          }}
        >
          Lynx
        </span>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1, maxWidth: 400 }}>
          <Input
            placeholder="종목명 검색 (예: 삼성전자)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onPressEnter={handleSearch}
            size="middle"
            style={{ flex: 1 }}
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={handleSearch}
          >
            검색
          </Button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {isAuthenticated ? (
            <Button type="default" ghost onClick={onLogout}>
              로그아웃
            </Button>
          ) : (
            <>
              <Link to="/login">
                <Button type="default" ghost>
                  로그인
                </Button>
              </Link>
              <Link to="/register">
                <Button type="primary">회원가입</Button>
              </Link>
            </>
          )}
        </div>
      </Header>
      <Content style={{ padding: 24 }}>{children}</Content>
    </Layout>
  );
}
