import type { ReactNode } from "react";
import { Button, Layout, Space } from "antd";
import {  LogoutOutlined } from "@ant-design/icons";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { clearBasicAuth, isAuthenticated } from "../shared/utils/authStorage";
import logo from "../assets/logo.jpg";

const { Header } = Layout;

interface AppHeaderProps {
  headerExtra?: ReactNode;
  showLogout?: boolean;
}

export default function AppHeader({ headerExtra, showLogout = true }: AppHeaderProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const authenticated = isAuthenticated();

  const handleLogout = () => {
    clearBasicAuth();
    navigate("/staff/login", { replace: true });
  };

  return (
    <Header
      style={{
        background: "#ffffff",
        borderBottom: "1px solid #f0f0f0",
        padding: "0 24px",
        height: 88,
        lineHeight: "88px",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          height: "100%",
        }}
      >
        <div />

        <img
          src={logo}
          alt="logo"
          onClick={() => navigate("/")}
          style={{ height: 70, objectFit: "contain", cursor: "pointer", display: "block", margin: "0 auto" }}
        />

        <Space style={{ justifySelf: "end" }} size="middle">
          {headerExtra}
          <LanguageSwitcher />

          {authenticated && showLogout && (
            <Button
              icon={<LogoutOutlined />}
              onClick={handleLogout}
            >
              {t("common.logout")}
            </Button>
          )}
        </Space>
      </div>
    </Header>
  );
}