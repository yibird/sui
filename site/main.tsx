import { render } from "@solidjs/web";
import "@sui/style/index.less";
import "./styles/site.less";
import { App } from "./App";

const root = document.getElementById("root");
if (root) {
  render(() => <App />, root);
}
