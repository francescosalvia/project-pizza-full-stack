import { Layout } from "antd";
import type { PropsWithChildren, ReactNode } from "react";
import AppHeader from "./AppHeader";

const { Content } = Layout;

interface AppLayoutProps extends PropsWithChildren {
  headerExtra?: ReactNode;
  showLogout?: boolean;
  fillHeight?: boolean;
}

export default function AppLayout({
  children,
  headerExtra,
  showLogout,
  fillHeight = false,
}: AppLayoutProps) {
  return (
    <Layout
      style={{
        height: "98vh",
        background: "#f5f5f5",
      }}
    >
      <AppHeader headerExtra={headerExtra} showLogout={showLogout} />

      <Content
        style={{
          flex: 1,
          minHeight: 0,
          ...(fillHeight
            ? { display: "flex", flexDirection: "column", overflow: "hidden" }
            : { overflowY: "auto" }),
          background: "#f5f5f5",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: 24,
            width: "100%",
            boxSizing: "border-box",
            ...(fillHeight && {
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
            }),
          }}
        >
          {children}
        </div>
      </Content>
    </Layout>
  );
}