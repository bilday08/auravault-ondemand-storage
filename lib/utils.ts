import { createCn } from "cn/config";

// Cỡ chữ riêng của design system (globals.css) — khai báo để khi gộp class,
// `text-h4`, `text-button`… không bị hiểu nhầm là màu chữ và bị xoá.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["display", "h1", "h2", "h3", "h4", "body-lg", "body", "caption", "price-xl", "price", "button"] },
      ],
    },
  },
});
