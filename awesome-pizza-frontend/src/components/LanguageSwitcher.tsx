import { Select } from "antd";
import { useTranslation } from "react-i18next";

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <Select
      value={i18n.language.startsWith("it") ? "it" : "en"}
      onChange={(value) => i18n.changeLanguage(value)}
      style={{ width: 140 }}
      options={[
        { value: "it", label: t("common.italian") },
        { value: "en", label: t("common.english") }
      ]}
    />
  );
}