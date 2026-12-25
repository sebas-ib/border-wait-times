import { Chips } from "@/components/chips";

import type { BorderFilter } from "../sections";

const OPTIONS: { value: BorderFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "mexico", label: "Mexico" },
  { value: "canada", label: "Canada" },
];

type Props = { value: BorderFilter; onChange: (value: BorderFilter) => void };

export function BorderFilterControl(props: Props) {
  return <Chips options={OPTIONS} {...props} />;
}
