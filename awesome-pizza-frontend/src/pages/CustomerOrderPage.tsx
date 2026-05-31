import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Divider,
  Empty,
  Flex,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Space,
  Table,
  Typography,
} from "antd";
import {
  MinusOutlined,
  PlusOutlined,
  ShoppingCartOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import AppLayout from "../layout/AppLayout";
import { axiosInstance } from "../api/axiosInstance";
import type { CreateOrderResponse, OrderItemRequest } from "../model/ApiModel";
import { useNavigate } from "react-router-dom";

interface MenuItem {
  key: string;
  name: string;
  description: string;
}

const MENU: MenuItem[] = [
  { key: "margherita", name: "Margherita", description: "Pomodoro, mozzarella, basilico" },
  { key: "diavola", name: "Diavola", description: "Pomodoro, mozzarella, salame piccante" },
  { key: "quattro-formaggi", name: "Quattro Formaggi", description: "Mozzarella, gorgonzola, parmigiano, fontina" },
  { key: "capricciosa", name: "Capricciosa", description: "Pomodoro, mozzarella, funghi, olive, prosciutto cotto" },
  { key: "marinara", name: "Marinara", description: "Pomodoro, aglio, origano, olio EVO" },
  { key: "bufalina", name: "Bufalina", description: "Pomodoro, mozzarella di bufala, basilico" },
  { key: "prosciutto-rucola", name: "Prosciutto e Rucola", description: "Pomodoro, mozzarella, prosciutto crudo, rucola, scaglie di parmigiano" },
  { key: "vegetariana", name: "Vegetariana", description: "Pomodoro, mozzarella, peperoni, zucchine, melanzane, olive" },
  { key: "salmone", name: "Salmone", description: "Mozzarella, salmone affumicato, rucola, limone" },
  { key: "nduja", name: "'Nduja", description: "Pomodoro, mozzarella, 'nduja calabrese, cipolla di Tropea" },
  { key: "tartufo", name: "Tartufo", description: "Mozzarella, crema di tartufo, funghi porcini, parmigiano" },
  { key: "boscaiola", name: "Boscaiola", description: "Mozzarella, funghi misti, salsiccia, rosmarino" },
  { key: "tonno-cipolla", name: "Tonno e Cipolla", description: "Pomodoro, mozzarella, tonno, cipolla" },
  { key: "ortolana", name: "Ortolana", description: "Pomodoro, mozzarella, verdure grigliate di stagione" },
  { key: "pugliese", name: "Pugliese", description: "Pomodoro, mozzarella, cipolla, olive nere, capperi" },
  { key: "americana", name: "Americana", description: "Pomodoro, mozzarella, wurstel, patatine fritte" },
];

interface CartItem {
  pizzaName: string;
  quantity: number;
  notes?: string;
}

export default function CustomerOrderPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [form] = Form.useForm();

  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const updateQuantity = (key: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[key] ?? 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [key]: next };
    });
  };

  const addToCart = (menuItem: MenuItem) => {
    const qty = quantities[menuItem.key] ?? 0;
    if (qty === 0) return;

    setCart((prev) => {
      const existing = prev.find((c) => c.pizzaName === menuItem.name);
      if (existing) {
        return prev.map((c) =>
          c.pizzaName === menuItem.name
            ? { ...c, quantity: c.quantity + qty }
            : c,
        );
      }
      return [...prev, { pizzaName: menuItem.name, quantity: qty }];
    });

    setQuantities((prev) => ({ ...prev, [menuItem.key]: 0 }));
    message.success(t("order.addedToCart", { name: menuItem.name, qty }));
  };

  const removeFromCart = (pizzaName: string) => {
    setCart((prev) => prev.filter((c) => c.pizzaName !== pizzaName));
  };

  const updateCartItemQty = (pizzaName: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.pizzaName === pizzaName
            ? { ...c, quantity: Math.max(1, c.quantity + delta) }
            : c,
        ),
    );
  };

  const handleConfirmOrder = () => {
    if (!customerName.trim()) {
      message.warning(t("order.customerNameRequired"));
      return;
    }
    if (cart.length === 0) return;

    Modal.confirm({
      title: t("order.confirmTitle"),
      content: t("order.confirmMessage"),
      okText: t("order.confirmOk"),
      cancelText: t("common.cancel"),
      onOk: () => submitOrder(),
    });
  };

  const submitOrder = async () => {
    setLoading(true);
    try {
      const items: OrderItemRequest[] = cart.map(({ pizzaName, quantity, notes }) => ({
        pizzaName,
        quantity,
        ...(notes ? { notes } : {}),
      }));

      const { data } = await axiosInstance.post<CreateOrderResponse>(
        "/api/v1/orders",
        { customerName: customerName.trim(), items },
      );

      message.success(t("order.success"));
      setCart([]);
      setCartOpen(false);
      setCustomerName("");
      setQuantities({});
      form.resetFields();

      Modal.confirm({
        title: t("order.successTitle"),
        icon: null,
        content: (
          <div>
            <p>{t("order.orderCode")}: <strong>{data.orderCode}</strong></p>
            <p>{t("order.trackHint")}</p>
          </div>
        ),
        okText: t("order.goToTrack"),
        cancelText: t("order.newOrder"),
        onOk: () => navigate("/track", { state: { orderCode: data.orderCode } }),
      });
    } catch {
      message.error(t("error.generic"));
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: t("order.pizzaName"),
      dataIndex: "name",
      key: "name",
      render: (name: string, record: MenuItem) => (
        <div>
          <Typography.Text strong>{name}</Typography.Text>
          <br />
          <Typography.Text type="secondary">{record.description}</Typography.Text>
        </div>
      ),
    },
    {
      title: t("order.quantity"),
      key: "quantity",
      width: 180,
      align: "center" as const,
      render: (_: unknown, record: MenuItem) => (
        <Space>
          <Button
            size="small"
            icon={<MinusOutlined />}
            onClick={() => updateQuantity(record.key, -1)}
            disabled={(quantities[record.key] ?? 0) === 0}
          />
          <InputNumber
            min={0}
            value={quantities[record.key] ?? 0}
            onChange={(val) =>
              setQuantities((prev) => ({ ...prev, [record.key]: val ?? 0 }))
            }
            style={{ width: 60 }}
            styles={{ input: { textAlign: "center" } }}
            controls={false}
            keyboard={false}
            onKeyDown={(e) => {
              if (!/\d/.test(e.key) && !["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)) {
                e.preventDefault();
              }
            }}
          />
          <Button
            size="small"
            icon={<PlusOutlined />}
            onClick={() => updateQuantity(record.key, 1)}
          />
        </Space>
      ),
    },
    {
      title: "",
      key: "action",
      width: 120,
      render: (_: unknown, record: MenuItem) => (
        <Button
          type="primary"
          size="small"
          icon={<ShoppingCartOutlined />}
          disabled={(quantities[record.key] ?? 0) === 0}
          onClick={() => addToCart(record)}
        >
          {t("order.addToCart")}
        </Button>
      ),
    },
  ];

  const cartIcon = (
    <Badge count={totalCartQty} offset={[-2, 2]}>
      <Button
        icon={<ShoppingCartOutlined />}
        shape="circle"
        size="large"
        onClick={() => setCartOpen(true)}
      />
    </Badge>
  );

  return (
    <AppLayout headerExtra={cartIcon} showLogout={false} fillHeight>
      <Card style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }} styles={{ body: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", padding: "16px 24px 24px" } }}>
        <Typography.Title level={3} style={{ marginTop: 0 }}>{t("order.menuTitle")}</Typography.Title>
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
          <Table
            dataSource={MENU}
            columns={columns}
            pagination={false}
            rowKey="key"
          />
        </div>
      </Card>

      <Modal
        title={t("order.cartTitle")}
        open={cartOpen}
        onCancel={() => setCartOpen(false)}
        width={600}
        footer={[
          <Button key="close" onClick={() => setCartOpen(false)}>
            {t("common.cancel")}
          </Button>,
          <Button
            key="confirm"
            type="primary"
            loading={loading}
            disabled={cart.length === 0 || !customerName.trim()}
            onClick={handleConfirmOrder}
          >
            {t("order.submit")}
          </Button>,
        ]}
      >
        <Form form={form} layout="vertical">
          <Form.Item label={t("order.customerName")} required>
            <Input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t("order.customerNamePlaceholder")}
              maxLength={100}
            />
          </Form.Item>
        </Form>

        <Divider />

        {cart.length === 0 ? (
          <Empty description={t("order.cartEmpty")} />
        ) : (
          <Flex vertical gap={12}>
            {cart.map((item) => (
              <Flex key={item.pizzaName} align="center" justify="space-between">
                <Typography.Text strong>{item.pizzaName}</Typography.Text>
                <Space>
                  <Button
                    size="small"
                    icon={<MinusOutlined />}
                    onClick={() => updateCartItemQty(item.pizzaName, -1)}
                    disabled={item.quantity <= 1}
                  />
                  <Typography.Text strong>{item.quantity}</Typography.Text>
                  <Button
                    size="small"
                    icon={<PlusOutlined />}
                    onClick={() => updateCartItemQty(item.pizzaName, 1)}
                  />
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => removeFromCart(item.pizzaName)}
                  />
                </Space>
              </Flex>
            ))}
          </Flex>
        )}
      </Modal>
    </AppLayout>
  );
}