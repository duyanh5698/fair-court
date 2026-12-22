import { Segmented } from "@/components/fc/segmented";

export function GenderPicker({ defaultValue = "nam" }: { defaultValue?: string }) {
  return (
    <Segmented
      name="gender"
      legend="Giới tính"
      defaultValue={defaultValue}
      options={[
        { value: "nam", label: "Nam" },
        { value: "nu", label: "Nữ" },
      ]}
    />
  );
}
