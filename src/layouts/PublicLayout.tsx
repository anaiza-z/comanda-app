import { Outlet } from "react-router-dom";
import Brand from "../components/Brand";

export default function PublicLayout() {
  return (
    <div className="comanda-app">
      <div className="cmd-wrap">
        <Brand />
        <Outlet />
      </div>
    </div>
  );
}
