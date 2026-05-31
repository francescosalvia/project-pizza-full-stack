import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Empty,
  Flex,
  message,
  Modal,
  Space,
  Spin,
  Tabs,
  Tag,
  Typography,
} from "antd";
import {
  CheckCircleOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import AppLayout from "../layout/AppLayout";
import { axiosInstance } from "../api/axiosInstance";
import type { ApiError, KitchenOrder } from "../model/ApiModel";

export default function KitchenPage() {
  const { t } = useTranslation();

  const [pendingOrders, setPendingOrders] = useState<KitchenOrder[]>([]);
  const [completedOrders, setCompletedOrders] = useState<KitchenOrder[]>([]);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [loadingCompleted, setLoadingCompleted] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [inProgressOrder, setInProgressOrder] = useState<KitchenOrder | null>(null);

  const fetchQueue = async () => {
    setLoadingQueue(true);
    try {
      const { data } = await axiosInstance.get<KitchenOrder[]>("/api/v1/orders/queue");
      const inProgress = data.find((o) => o.status === "IN_PROGRESS") ?? null;
      const pending = data.filter((o) => o.status === "PENDING");
      setInProgressOrder(inProgress);
      setPendingOrders(pending);
    } catch {
      message.error(t("error.generic"));
    } finally {
      setLoadingQueue(false);
    }
  };

  const fetchCompleted = async () => {
    setLoadingCompleted(true);
    try {
      const { data } = await axiosInstance.get<KitchenOrder[]>("/api/v1/orders/completed");
      setCompletedOrders(data);
    } catch {
      setCompletedOrders([]);
    } finally {
      setLoadingCompleted(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    axiosInstance.get<KitchenOrder[]>("/api/v1/orders/queue")
      .then(({ data }) => {
        if (cancelled) return;
        setInProgressOrder(data.find((o) => o.status === "IN_PROGRESS") ?? null);
        setPendingOrders(data.filter((o) => o.status === "PENDING"));
      })
      .catch(() => { if (!cancelled) message.error(t("error.generic")); })
      .finally(() => { if (!cancelled) setLoadingQueue(false); });

    axiosInstance.get<KitchenOrder[]>("/api/v1/orders/completed")
      .then(({ data }) => { if (!cancelled) setCompletedOrders(data); })
      .catch(() => { if (!cancelled) setCompletedOrders([]); })
      .finally(() => { if (!cancelled) setLoadingCompleted(false); });

    return () => { cancelled = true; };
  }, [t]);

  const handleTake = (order: KitchenOrder) => {
    Modal.confirm({
      title: t("kitchen.confirmTake"),
      content: `${order.customerName} — ${order.orderCode}`,
      okText: t("kitchen.take"),
      cancelText: t("common.cancel"),
      onOk: async () => {
        setActionLoading(order.id);
        try {
          await axiosInstance.patch(`/api/v1/orders/${order.id}/take`);
          message.success(t("kitchen.taken"));
          // Move order to in-progress locally (queue endpoint only returns PENDING)
          setInProgressOrder({ ...order, status: "IN_PROGRESS" });
          setPendingOrders((prev) => prev.filter((o) => o.id !== order.id));
        } catch (err) {
          const apiErr = err as ApiError;
          message.error(apiErr.message || t("error.generic"));
        } finally {
          setActionLoading(null);
        }
      },
    });
  };

  const handleComplete = (order: KitchenOrder) => {
    Modal.confirm({
      title: t("kitchen.confirmComplete"),
      content: `${order.customerName} — ${order.orderCode}`,
      okText: t("kitchen.complete"),
      cancelText: t("common.cancel"),
      onOk: async () => {
        setActionLoading(order.id);
        try {
          await axiosInstance.patch(`/api/v1/orders/${order.id}/complete`);
          message.success(t("kitchen.completed"));
          // Move from in-progress to completed locally
          setInProgressOrder(null);
          setCompletedOrders((prev) => [{ ...order, status: "COMPLETED" }, ...prev]);
        } catch (err) {
          const apiErr = err as ApiError;
          message.error(apiErr.message || t("error.generic"));
        } finally {
          setActionLoading(null);
        }
      },
    });
  };

  const renderOrderCard = (order: KitchenOrder, actions?: React.ReactNode) => (
    <Card
      key={order.id}
      size="small"
      style={{ marginBottom: 12 }}
      styles={{ body: { padding: 16 } }}
    >
      <Flex justify="space-between" align="center">
        <div>
          <Typography.Text strong style={{ fontSize: 16 }}>
            {order.customerName}
          </Typography.Text>
          <Typography.Text type="secondary" style={{ marginLeft: 12 }}>
            {order.orderCode}
          </Typography.Text>
          <div style={{ marginTop: 4 }}>
            {order.items.map((item) => (
              <Tag key={item.id}>
                {item.quantity}x {item.pizzaName}
                {item.notes && ` (${item.notes})`}
              </Tag>
            ))}
          </div>
          <Typography.Text type="secondary" style={{ fontSize: 12, display: "block", marginTop: 4 }}>
            {order.createdAt}
          </Typography.Text>
        </div>
        {actions && <Space>{actions}</Space>}
      </Flex>
    </Card>
  );

  const pendingTab = (
    <Spin spinning={loadingQueue}>
      {/* In progress order */}
      {inProgressOrder && (
        <div style={{ marginBottom: 24 }}>
          <Typography.Title level={5} type="warning">
            {t("kitchen.inProgress")}
          </Typography.Title>
          {renderOrderCard(
            inProgressOrder,
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              loading={actionLoading === inProgressOrder.id}
              onClick={() => handleComplete(inProgressOrder)}
            >
              {t("kitchen.complete")}
            </Button>,
          )}
        </div>
      )}

      {/* Pending queue */}
      <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
        <Typography.Title level={5} style={{ margin: 0 }}>
          {t("kitchen.pendingQueue")} ({pendingOrders.length})
        </Typography.Title>
        <Button icon={<ReloadOutlined />} onClick={fetchQueue} size="small">
          {t("kitchen.refresh")}
        </Button>
      </Flex>

      {pendingOrders.length === 0 && !inProgressOrder ? (
        <Empty description={t("kitchen.empty")} />
      ) : (
        pendingOrders.map((order, idx) =>
          renderOrderCard(
            order,
            idx === 0 && !inProgressOrder ? (
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                loading={actionLoading === order.id}
                onClick={() => handleTake(order)}
              >
                {t("kitchen.take")}
              </Button>
            ) : null,
          ),
        )
      )}
    </Spin>
  );

  const completedTab = (
    <Spin spinning={loadingCompleted}>
      <Flex justify="flex-end" style={{ marginBottom: 12 }}>
        <Button icon={<ReloadOutlined />} onClick={fetchCompleted} size="small">
          {t("kitchen.refresh")}
        </Button>
      </Flex>

      {completedOrders.length === 0 ? (
        <Empty description={t("kitchen.noCompleted")} />
      ) : (
        completedOrders.map((order) =>
          renderOrderCard(
            order,
            <Tag color="green">{t("kitchen.completedStatus")}</Tag>,
          ),
        )
      )}
    </Spin>
  );

  return (
    <AppLayout>
      <Typography.Title level={3}>{t("kitchen.title")}</Typography.Title>
      <Tabs
        defaultActiveKey="pending"
        items={[
          { key: "pending", label: t("kitchen.tabPending"), children: pendingTab },
          { key: "completed", label: t("kitchen.tabCompleted"), children: completedTab },
        ]}
      />
    </AppLayout>
  );
}