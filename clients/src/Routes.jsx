import {
  createBrowserRouter,
} from "react-router";
import App from "./App";
import BkashSuccess from "./BkashSuccess";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App></App>,
  },
  {
    path: "/:id",
    Component: BkashSuccess,
  },

]);