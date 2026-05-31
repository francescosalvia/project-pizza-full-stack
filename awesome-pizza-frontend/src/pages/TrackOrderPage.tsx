import { useEffect, useState } from "react";
import { Button, Card, Form, Input, Spin, Tag, Typography, message } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import AppLayout from "../layout/AppLayout";
import { axiosInstance } from "../api/axiosInstance";
import type { ApiError, OrderTrackingResponse } from "../model/ApiModel";
import PizzaAnimation from "../components/PizzaAnimation";
import PizzaOvenAnimation from "../components/PizzaOvenAnimation";
import PizzaBoxAnimation from "../components/PizzaBoxAnimation";


const STATUS_COLORS: Record<string, string> = {
  PENDING: "orange",
  IN_PROGRESS: "blue",
  COMPLETED: "green",
};

async function fetchOrder(code: string): Promise<OrderTrackingResponse> {
  const { data } = await axiosInstance.get<OrderTrackingResponse>(
    `/api/v1/orders/track/${encodeURIComponent(code)}`,
  );
  return data;
}

export default function TrackOrderPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const passedCode = (location.state as { orderCode?: string } | null)?.orderCode;

  const [orderCode, setOrderCode] = useState(passedCode ?? "");
  const [order, setOrder] = useState<OrderTrackingResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const trackOrder = async (code: string) => {
    if (!code) return;
    setLoading(true);
    setOrder(null);
    try {
      setOrder(await fetchOrder(code));
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.code === "ORDER_NOT_FOUND") {
        message.error(t("track.notFound"));
      } else {
        message.error(t("error.generic"));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!passedCode) return;

    let cancelled = false;

    fetchOrder(passedCode)
      .then((data) => { if (!cancelled) setOrder(data); })
      .catch(() => { if (!cancelled) message.error(t("error.generic")); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [passedCode, t]);

  const handleTrack = () => trackOrder(orderCode.trim());

  return (
    <AppLayout showLogout={false}>
      <div style={{ display: "flex", justifyContent: "center", paddingTop: 40 }}>
        <Card style={{ width: 500, textAlign: "center" }}>
          <Typography.Title level={3}>{t("track.title")}</Typography.Title>

          <Form layout="inline" onFinish={handleTrack} style={{ justifyContent: "center", marginBottom: 32 }}>
            <Form.Item>
              <Input
                placeholder={t("track.placeholder")}
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                style={{ width: 280 }}
                allowClear
              />
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SearchOutlined />}
                loading={loading}
              >
                {t("track.submit")}
              </Button>
            </Form.Item>
          </Form>

          {loading && <Spin style={{ marginTop: 24 }} />}

          {order && (
            <div style={{ marginTop: 16 }}>
              <Typography.Text type="secondary">{t("track.customerName")}</Typography.Text>
              <Typography.Title level={4} style={{ margin: "4px 0 16px" }}>
                {order.customerName}
              </Typography.Title>

              <Typography.Text type="secondary">{t("track.orderCode")}</Typography.Text>
              <Typography.Title level={5} style={{ margin: "4px 0 24px", fontFamily: "monospace" }}>
                {order.orderCode}
              </Typography.Title>

              <div style={{ margin: "58px 0 24px" }}>
                {order.status === "COMPLETED" && <PizzaBoxAnimation size={150} />}
                {order.status === "IN_PROGRESS" && <PizzaOvenAnimation size={150} />}
                {order.status === "PENDING" && <PizzaAnimation size={150} />}
              </div>

              <Typography.Text type="secondary">{t("track.status")}</Typography.Text>
              <div style={{ marginTop: 8 }}>
                <Tag color={STATUS_COLORS[order.status]} style={{ fontSize: 16, padding: "4px 16px" }}>
                  {t(`track.statuses.${order.status}`)}
                </Tag>
              </div>
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}