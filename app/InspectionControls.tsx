import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Footprints, X } from "lucide-react";
import type { Step } from "./inspection";

type Props = {
  active: boolean;
  fa: boolean;
  toggle: () => void;
  step: (direction: Step) => void;
};

export default function InspectionControls({ active, fa, toggle, step }: Props) {
  const labels = fa ? ["چپ", "جلو", "عقب", "راست"] : ["Left", "Forward", "Back", "Right"];
  const actions = [["left",ArrowLeft],["forward",ArrowUp],["back",ArrowDown],["right",ArrowRight]] as const;
  return <>
    <button className="inspection-toggle" aria-pressed={active} onClick={toggle}>
      {active ? <X size={16}/> : <Footprints size={16}/>}
      {active ? (fa ? "خروج" : "Exit") : (fa ? "قدم بزن" : "Walk")}
    </button>
    {active && actions.map(([direction, Icon], i) =>
      <button key={direction} aria-label={labels[i]} title={labels[i]} onClick={() => step(direction)}>
        <Icon size={17}/>
      </button>)}
  </>;
}
