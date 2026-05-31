import { Button, Card, Form, Input, Typography, message } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { saveBasicAuth } from "../shared/utils/authStorage";
import { axiosInstance } from "../api/axiosInstance";
import AppLayout from "../layout/AppLayout";

type LoginFormValues = {
  username: string;
  password: string;
};

export default function StaffLoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const onFinish = async ({ username, password }: LoginFormValues) => {
    const authHeader = `Basic ${btoa(`${username}:${password}`)}`;

    try {
      await axiosInstance.post("/api/v1/auth/login", null, {
        headers: { Authorization: authHeader },
      });

      saveBasicAuth(authHeader);
      message.success(t("login.success"));

      const redirectTo = location.state?.from?.pathname || "/kitchen";
      navigate(redirectTo, { replace: true });
    } catch {
      message.error(t("login.invalidCredentials"));
    }
  };

  return (
    <AppLayout showLogout={false}>
      <Card style={{ maxWidth: 420, margin: "80px auto" }}>
        <Typography.Title level={2}>{t("login.title")}</Typography.Title>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            label={t("login.username")}
            name="username"
            rules={[{ required: true, message: t("login.usernameRequired") }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label={t("login.password")}
            name="password"
            rules={[{ required: true, message: t("login.passwordRequired") }]}
          >
            <Input.Password />
          </Form.Item>

          <Button type="primary" htmlType="submit" block>
            {t("login.submit")}
          </Button>
        </Form>
      </Card>
    </AppLayout>
  );
}