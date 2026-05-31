import { Card, Flex, Typography } from "antd";
import { ShoppingCartOutlined, SearchOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AppLayout from "../layout/AppLayout";


const { Title, Text } = Typography;

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <AppLayout>
      <Flex vertical align="center" gap={48} style={{ paddingTop: 32 }}>
       

        <Title level={2} style={{ margin: 0, textAlign: "center" }}>
          {t("home.welcome")}
        </Title>

        <Flex
          gap={24}
          wrap="wrap"
          justify="center"
          style={{ width: "100%", maxWidth: 700 }}
        >
          <Card
            hoverable
            onClick={() => navigate("/order")}
            style={{ flex: 1, minWidth: 260, textAlign: "center", cursor: "pointer" }}
            styles={{ body: { padding: "48px 24px" } }}
          >
            <Flex vertical align="center" gap={16}>
              <ShoppingCartOutlined style={{ fontSize: 48, color: "#fa541c" }} />
              <Title level={3} style={{ margin: 0 }}>
                {t("home.createOrder")}
              </Title>
              <Text type="secondary">{t("home.createOrderDesc")}</Text>
            </Flex>
          </Card>

          <Card
            hoverable
            onClick={() => navigate("/track")}
            style={{ flex: 1, minWidth: 260, textAlign: "center", cursor: "pointer" }}
            styles={{ body: { padding: "48px 24px" } }}
          >
            <Flex vertical align="center" gap={16}>
              <SearchOutlined style={{ fontSize: 48, color: "#1677ff" }} />
              <Title level={3} style={{ margin: 0 }}>
                {t("home.trackOrder")}
              </Title>
              <Text type="secondary">{t("home.trackOrderDesc")}</Text>
            </Flex>
          </Card>
        </Flex>
      </Flex>
    </AppLayout>
  );
}
