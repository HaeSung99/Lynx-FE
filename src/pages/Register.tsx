import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/error';

const { Title } = Typography;

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: {
    email: string;
    password: string;
    nickname: string;
  }) => {
    setLoading(true);
    try {
      await register(values.email, values.password, values.nickname);
      message.success('회원가입 및 로그인되었습니다.');
      navigate('/');
    } catch (err) {
      message.error(getApiErrorMessage(err, '회원가입 실패'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '48px auto' }}>
      <Card>
        <Title level={3} style={{ textAlign: 'center', marginBottom: 24 }}>
          회원가입
        </Title>
        <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            name="email"
            label="이메일"
            rules={[
              { required: true, message: '이메일을 입력하세요.' },
              { type: 'email', message: '올바른 이메일을 입력하세요.' },
            ]}
          >
            <Input type="email" placeholder="email@example.com" size="large" />
          </Form.Item>
          <Form.Item
            name="password"
            label="비밀번호"
            rules={[
              { required: true, message: '비밀번호를 입력하세요.' },
              { min: 8, message: '비밀번호는 8자 이상이어야 합니다.' },
            ]}
          >
            <Input.Password placeholder="8자 이상" size="large" />
          </Form.Item>
          <Form.Item
            name="nickname"
            label="닉네임"
            rules={[{ required: true, message: '닉네임을 입력하세요.' }]}
          >
            <Input placeholder="닉네임" size="large" />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              size="large"
            >
              회원가입
            </Button>
          </Form.Item>
          <div style={{ textAlign: 'center' }}>
            <Link to="/login">이미 계정이 있으신가요? 로그인</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}
