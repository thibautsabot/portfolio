import assert from "node:assert/strict";
import { test } from "node:test";
import { cx } from "./css.ts";

test("cx joins the class names that are set and drops the rest", () => {
  const isOn = true;
  const isOff = false;
  assert.equal(cx("tab", isOn && "on", isOff && "off", null, undefined, ""), "tab on");
  assert.equal(cx(false, undefined), "");
});
