"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const plans_1 = require("./plans");
(0, node_test_1.default)("calculates every paid plan only on the server", () => {
    strict_1.default.equal((0, plans_1.expectedAmount)("essential", 1), 2500);
    strict_1.default.equal((0, plans_1.expectedAmount)("evolution", 2), 10000);
    strict_1.default.equal((0, plans_1.expectedAmount)("personal_trainer", 12), 180000);
});
(0, node_test_1.default)("rejects unknown plans", () => {
    strict_1.default.equal((0, plans_1.expectedAmount)("free", 1), null);
    strict_1.default.equal((0, plans_1.expectedAmount)("unknown", 1), null);
    strict_1.default.equal((0, plans_1.expectedAmount)(undefined, 1), null);
});
(0, node_test_1.default)("rejects invalid durations", () => {
    strict_1.default.equal((0, plans_1.expectedAmount)("essential", 0), null);
    strict_1.default.equal((0, plans_1.expectedAmount)("essential", -1), null);
    strict_1.default.equal((0, plans_1.expectedAmount)("essential", 13), null);
    strict_1.default.equal((0, plans_1.expectedAmount)("essential", 1.5), null);
    strict_1.default.equal((0, plans_1.expectedAmount)("essential", "many"), null);
});
(0, node_test_1.default)("accepts numeric durations from HTTP payloads", () => {
    strict_1.default.equal((0, plans_1.expectedAmount)("essential", "3"), 7500);
});
//# sourceMappingURL=plans.test.js.map