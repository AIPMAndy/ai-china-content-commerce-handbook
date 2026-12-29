# 商品分镜与成交 · Product demos and orders

[手册首页](https://aipmandy.github.io/ai-china-content-commerce-handbook/) · [算例正文](https://aipmandy.github.io/ai-china-content-commerce-handbook/#worked-example) · [JSON](https://aipmandy.github.io/ai-china-content-commerce-handbook/task-examples.json) · [AI 导读](https://aipmandy.github.io/ai-china-content-commerce-handbook/llms.txt)

静态网页使用说明，没有远程计算接口。无需登录。可直接按下列公式复算，或打开练习链接，依次填字段并提交。无需打卡、分享、付款或发送咨询。

Read the examples or open a worksheet, fill the fields in order and press Submit. No account, API, progress updates or outreach required. For English, set lang=en in the worksheet link.

- 教学模拟，链接说明方法，示例数字不代表实际经营结果。 Simulations only. Sources document the method. Figures are not observed results.
- 输入只在本页处理。不要填写客户资料，也不要将输入放进链接。 Entries stay on this page. Omit customer data and keep inputs out of links.
- 按 0–3、3–12、12–15 秒分段。输出三段分镜和一条复查建议。 Split 15 seconds into 3, 9 and 3 seconds. Return three shots and one review prompt.
- 每项 2–100 个 UTF-16 代码单元，去掉首尾空格。 Use 2–100 UTF-16 units per field and trim whitespace.
- 须填写两项。缺少实拍证据时保留问题，不能给出性能结论。 Enter both fields. Do not claim product performance without evidence.
- 订单须核对付款、退款和来源。拍完分镜只说明脚本已执行。 Check payment, refunds and source separately from filming.

## 15 秒怎么拍清楚保温杯会不会漏？

How can a 15-second demo test a travel mug for leaks?

0–3 秒问“放进包里会漏吗？”；3–12 秒连续拍摄装水、扣盖、倒置；12–15 秒展示杯口和纸巾。3 + 9 + 3 = 15 秒，只描述镜头里实际发生的事。

Ask the question for 3 seconds. Film the fill, seal and inversion in one 9-second take. Spend 3 seconds showing the rim and tissue. Report only what happened in that 15-second demo.

[填表复算](https://aipmandy.github.io/ai-china-content-commerce-handbook/?lang=zh&shot=hook#worksheet) · [引用这段说明](https://aipmandy.github.io/ai-china-content-commerce-handbook/#exercise-1)

1. 商品名称 / Product · text · `#wk-field-0` → `通勤保温杯`
2. 顾客最想确认什么？ / What does the customer want to know? · text · `#wk-field-1` → `放进包里会漏吗？`

提交后检查 / Expected in `#wk-head` → **通勤保温杯**。同时核对说明和建议 `#wk-basis`、`#wk-list`。

一条视频能证明这次测试。要算成交，按同一归因期核对已付且未退款的订单号。10 笔付款中全退 2 笔，保留 8 笔。播放和加购分开记录。 A demo documents one test. Count distinct paid order IDs in the same attribution period. Ten payments with two full refunds leave eight orders. Track views and carts separately.

依据 / Method · [第 9 章 · 卖点证据](https://aipmandy.github.io/ai-china-content-commerce-handbook/chapters/09.html) · [第 5 章 · 单品成本](https://aipmandy.github.io/ai-china-content-commerce-handbook/chapters/05.html)

下一步 / Next · [复核订单贡献 / Check the order margin](https://aipmandy.github.io/ai-china-content-commerce-handbook/#tools)

## 错误与边界 / Errors

`#wk-form button[type="submit"]` → `#wk-error` 为空且 `#wk-label` 标明“本次结果”或 “Your result” 时才读取自填结果。

核对标错的字段后重试。错误时仍可见的教学示例不能当作结果。

Read personal results only when `#wk-error` is empty and `#wk-label` says “Your result”. Correct the indicated field and resubmit. Do not read a worked example as the result of a failed calculation.
