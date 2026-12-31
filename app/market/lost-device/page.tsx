import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { LOST_DEVICE } from "@/lib/lost-device";
import { LostDeviceView } from "./view";

export const generateMetadata = publicPage({
  path: LOST_DEVICE,
  title: "Lost or stolen phone with crypto on it: what now?",
  description:
    "What to do in the first hour when a phone, a hardware wallet or a recovery phrase with crypto is lost or stolen, in the right order.",
});

export default function LostDevicePage() {
  return (
    <OpenToAll>
      <LostDeviceView />
    </OpenToAll>
  );
}
