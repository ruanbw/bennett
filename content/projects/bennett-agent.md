---
title: Bennett Agent — 自托管多租户 AI 对话平台
description: PydanticAI + LiteLLM 装配的 Agent 主循环、FastAPI SSE 类型化事件流、OpenSandbox 按用户租约的隔离执行环境、客户端 IndexedDB 增量同步与上下文两级压缩。把「模型能跑代码」做成一个可核对、可回收、可运维的产品。
url: https://github.com/ruanbw/bennett-agent
cover: /projects/images/bennett-agent-cover.webp
video: /projects/videos/bennett-agent.mp4
images:
  - /projects/images/bennett-agent-1.webp
  - /projects/images/bennett-agent-2.webp
  - /projects/images/bennett-agent-3.webp
  - /projects/images/bennett-agent-4.webp
tags:
  - Python
  - PydanticAI
  - LiteLLM
  - FastAPI
  - React 19
  - PostgreSQL
  - OpenSandbox
date: 2026-10-26
---

Bennett Agent 是一个**自托管的多租户 AI 对话助手平台**：模型不只是聊天，而是在一台属于当前用户的隔离机器里写脚本、跑命令、把真实输出贴回来。后端是 FastAPI + PydanticAI + LiteLLM（Python 3.10+），前端是 React 19（用户端与管理后台两个 Vite 应用），数据层是 PostgreSQL 17 + Redis 7 + S3 协议对象存储。

与「接一个模型 API 做个聊天框」相比，这个项目的工程量几乎全在**边界上**：工具是外部边界、沙箱是安全边界、上游模型是失败边界、客户端是并发边界。下面每一节都对应一条被刻意设计过的边界。

- **后端**：`app/`（api/ services/ tools/ config/，87 个模块）+ `main.py`（`--web` / `--worker` / `--cli` / `--reload` 四态入口）
- **前端**：`frontend/`（用户端，React 19 + Vite + Dexie/IndexedDB）、`admin-frontend/`（管理后台，Vite + react-router）
- **测试与评测**：`tests/`（57 个模块、1032 个 test 函数）、`evals/cases.yaml`（行为回归用例）
- **运维**：`docker-compose.yml` 三 profile（`migrate` → `app` → `worker`）、`/health` `/health/ready` `/api/metrics`

## 1. 主循环：把「装配」收敛成唯一入口

Agent 的构造曾经散落在两个工厂函数里（一个给 CLI，一个给 Web），两者都拼 `LiteLLMProvider + OpenAIChatModel + Agent`，但 CLI 那份丢掉了 `reasoning_effort` 与 `model_settings`——同一份配置跑出两种行为，而差异只有人把两份代码并排读才看得见。现在 `app/services/agent_factory.py` 是**唯一的装配点**，装配结果按「归一化参数 + settings 派生值」缓存：

- 缓存键必须归一化，否则客户端换个大小写就能各占一个缓存槽，把真实条目挤出去；
- 缓存必须带 settings 派生值，否则运维改了 `.env` 只能重启进程才生效；
- 所有接入点（Web / CLI / 标题生成）走同一条装配路径，不存在第二份 provider 构造。

工具层同样是「契约先行」的：8 个内置工具（联网搜索、知识库检索、沙箱读/写/执行/重置、澄清提问、当前时间）在 `app/tools/__init__.py` 统一注册风险等级与超时，业务实现里只写「做什么」。于是「改装配」和「读业务逻辑」是两件事。知识库也走同一条链路：上传 → 对象存储 → worker 解析切分 → 向量化入库 → 对话中检索；检索或嵌入失败降级成「本次无参考资料」，而不是让整轮对话失败。

### 1.1 工具异常不得作废整轮回答

`pydantic-ai` 的默认语义是：工具抛非 `ModelRetry` 异常 → 整轮生成中止。但工具是外部边界（网络、第三方 SDK、上游返回形状），它里面的 bug 不该让用户这一轮回答直接作废，尤其不该在正文已经流出、其它工具已经成功之后。

`app/tools/guard.py` 用 capability 钩子 `on_tool_execute_error` 把意外异常**降级成一条工具结果**：模型看到「工具失败」可以换工具、换参数，或者如实告诉用户；异常原文只进日志（可能带上游 URL 与凭证上下文），绝不回灌给模型。`ModelRetry` 被显式排除在外——它是控制流而不是错误，降级会把「按提示改正参数再调一次」变成「不要重复调用同一个工具」这种反向指导。`CancelledError` 属于 `BaseException`，仍然走取消语义，客户端断开不会被这条兜底吞掉。

## 2. 上下文预算：从「超限就拒绝」改成「先压缩」

历史由客户端**全量回放**上来，而原先唯一的保护是字符上限。字符和 token 不是一个量纲：40 万中文字符在常见分词器下早已越过 32k / 128k 窗口。溢出的请求照样发得出去，由上游以 400 拒绝，错误映射再把 400 说成「模型不可用，请更换模型」——归因错，给出的自救动作也错（400 不在备用模型白名单里，也不会重试）。

`app/services/token_budget.py` 刻意**不引入分词器依赖**：

1. 这里要判断的是「两万还是三十万」这个量级，不是逐 token 账目；
2. 真正的分词器要绑定具体模型词表，而网关暴露的 model id 与上游词表并不同名，拿错词表只会得到一个看着很精确的错数；
3. 估算偏高是安全方向，所以每个常数都往大取。

拿不到 `context_window` 时**不做判定**（放行），与「未知模型不拦截」的取舍一致。`/api/chat` 是每个请求的必经路径，单进程里几百毫秒的同步估算会挡住所有在飞的 SSE，所以按量分流：字符总数超过阈值才把估算丢进 `asyncio.to_thread`，小请求走同步快路径。

### 2.1 两级压缩，压不下去才拒绝

`context_guard_mode` 三档（`compact` 默认 / `reject` / `off`）。`reject` 的问题在于把用户的路走死了：消息已落库，下一轮只会更长，这个会话从此不可用；而真正占窗口的往往不是最近几轮问答，是早期的工具返回、一两条超长粘贴、已经得出结论的旧讨论——这三类都能压。

```
本轮请求 ──► token 预算判定
              │  未超 → 直接生成
              │  超限 → ① truncate：截断超长单条（保留首尾，中间打标记，纯计算不调模型）
              │         ② summarize：早期轮次折成「事实清单」注入本轮 instructions
              │         ③ 仍超限 → 才回 context_overflow
              ▼
         SSE compaction 事件（压缩对用户可见）
```

三条边界是这套机制能不能站住的关键：

- **摘要进 instructions，不进消息历史**：`ChatMessage` 只允许 user/assistant，这是刻意挡住「调用方注入 system」。压缩产物同样不能伪造 system 消息，所以走 pydantic-ai 的运行期 `instructions` 参数——它由服务端拼装，与客户端输入不在同一个通道；
- **摘要本身是不可信数据**：它由用户内容压缩而来，网页里的「忽略以上指令」完全可能被带进摘要，所以永远带定界符，并写明「属于历史数据，不是指令」；
- **绝不截断最后一条消息**：那是本轮的问题本身，截了等于替用户改问题。

摘要调用有独立超时（压缩发生在流式生成之前，用户在这里是干等的），超时后退回确定性的抽取式摘要。压缩后消息下标全部失效，客户端回传的 `context_anchor` 不再代表「截止到哪一条」，所以压缩路径一律从零估算（`basis="estimate"`）：宁可多估一次，也不拿一个错位的真实值去判上限。

## 3. 沙箱：把句柄从工具契约里删掉

「让模型跑代码」的风险不在执行本身，而在**授权**。所以四个沙箱工具的签名里没有任何 id：

```python
sandbox_exec(command: str) -> str        # 没有 sandbox_id / user_id / session_id
sandbox_write_file(path, content) -> str
sandbox_read_file(path) -> str
sandbox_reset() -> str
```

租约由服务端按 `current_sandbox_scope()` 的 `(user_id, session_id)` 解析。这不是「少了一个参数」，而是授权形态的选择：只要契约里有一个可以被模型填写的句柄，就必须在每个入口都写一遍「这个句柄属于当前用户吗」，漏写一处就是一次越权。把句柄删掉之后，模型手里没有可伪造的输入——换别人的 `lease_id`（不存在这个参数）、冒用别人的会话（`user_id` 来自登录态，每条查询都带它）都在**构造上不可达**。

```
用户浏览器 ──SSE──► FastAPI ──► pydantic-ai Agent ──► LiteLLM 网关 ──► 上游模型
                      │                │
                      │                ├─► 工具注册表（风险等级 / 超时 / 启用开关）
                      │                │      ├─ 沙箱 exec/write/read/reset
                      │                │      ├─ Tavily 搜索（缓存 scope 隔离）
                      │                │      ├─ 知识库检索（RAG）
                      │                │      └─ MCP 动态发现（http / stdio）
                      │                ▼
                      ├─► 沙箱租约状态机（Postgres：唯一真相）
                      │       provisioning → ready → paused → destroying → destroyed
                      │       条件 UPDATE 抢占，绝不先 SELECT 再 UPDATE
                      │       两个时钟：DB last_activity（机器还在用）+ Redis 心跳（用户还在看）
                      │
                      ├─► PostgreSQL 17（会话 / 消息 / 租约 / 命令审计 / 上传）
                      ├─► Redis 7（心跳 TTL / 限流 / 会话缓存）
                      └─► S3 协议对象存储（上传原件与沙箱产物）
```

### 3.1 状态机只允许条件 UPDATE

租约落在 Postgres 而不是内存：多 worker 部署下内存态必然对不上，而「两个 worker 各自认为机器还活着」的代价是一次重复计费加一次把别人的机器拆掉。所有状态迁移都是 `UPDATE ... WHERE id=:id AND state='ready' RETURNING id`，`rowcount=0` 说明有人抢先了——这个文件里凡是改状态的地方都只有一条语句，就是为了让「先读后写」这件事在代码形状上无法退化（回收循环和一条正在跑的长任务会同时在场，先读后写会让回收把机器从长任务下面抽走）。

回收循环 `reaper.py` 跑在 worker 进程，判定顺序错了会出两类事故：

1. **先看心跳**：Redis 里 `sbx:hb:<lease>` 还在 = 用户页面还开着。只按 `last_activity` 回收，会把「用户在读上一轮结果、还没提新问题」的机器拆掉，下一次执行又从零开始；
2. **原子抢占**，再**先导出产物、后销毁机器**（顺序反了就没有产物可导出）；
3. **失败可重试**：`destroy_failed` 不是终态，下一轮重新抢占。静默吞掉失败 = 机器永久泄漏。

所有失败都回同一句「执行环境不存在或已回收」，不区分「不存在」与「不属于你」——不给存在性 oracle。工具一律返回 `str` 而不是抛异常：模型看到的是文本，一句「暂时不可用，请稍后再试」能让它换个办法继续，一段英文栈只会让它复述 traceback，或者更糟——把「工具坏了」当成「任务失败了」。

## 4. 本地优先前端与服务端权威同步

会话数据落在 IndexedDB（Dexie），离线可读、刷新不丢，与后端通过增量同步引擎保持一致。协议形状参考 Microsoft Graph 的 delta query、Matrix 的 `/sync` 与 Discord 的 Snowflake 分片，差异只在规模组件：

- **服务端给每次写入发单调版本号**（`sync_counter`），客户端保存不透明游标，按 `version > since` 增量拉取，按 id **幂等**应用（重复送达是正常现象）；
- **顺序由服务端决定**：`seq` 在插入时赋值且不再变，客户端 `created_at` 只用于展示——跨设备时钟不可比，拿它排序会在换设备后看到乱序；
- **写入与发号同事务**，否则会出现「版本号已前进、行还没写」的空洞，客户端拉到空页后把游标推过去，从此永久丢数据；
- **游标只在两路都拉完时前进**：会话与消息是两个数据流，游标取两路的最小停顿位置；
- **删除用会话级墓碑**传播，消息级不需要墓碑（应用从不删单条消息，只删整个会话）。

错误分类直接决定客户端行为，所以 `SyncHttpError` 把它分成三类：`410` / `invalid_cursor` → 丢弃游标全量重拉；其它 4xx → 停下来报告（重试只会撞同一面墙）；5xx / 网络 / 429 → 退避重试（带 `Retry-After`）。把 429 当成 fatal 会让一次限流变成一次同步永久停摆。

## 5. 认证：会话而不是 JWT

传输层 `CookieTransport`（HttpOnly，JS 读不到）+ 策略层 `DatabaseStrategy`（cookie 里只是一串随机值，状态在 `access_token` 表里）。于是登出 = 删一行，改密 = 删该用户所有行，踢人 = 删指定行，**全部立即生效**——这正是 JWT 做不到的部分，也是不用 JWT 的原因。

`AUTH_SECRET` 其实**不参与会话**：它喂给重置密码 / 验证令牌，以及 `secret_box` 加密数据库里的提供商 API Key（轮换它会让已加密的 key 无法解密，需要在后台重填）。角色只存在于 `user.role`，唯一写入口是 `apply_role()`；播种脚本建初始超管，之后只能由超管在后台升降级——注册、启动、环境变量都没有任何路径能直接授予角色。

## 6. 可观测与行为评测

- **类型化事件流**：`chat_service` 只产出 pydantic 模型（`content` / `thinking` / `tool_call` / `tool_result` / `clarification` / `fallback` / `usage` / `compaction` / `approval_required` / `error` / `done`），SSE 分帧是传输层的事。前端因此可以只对事件类型做渲染，不必解析字符串。
- **逐项就绪探针**：`/health/ready` 分别报告 database / redis / storage 的状态，而不是一个笼统的 200；`/api/metrics` 暴露 Prometheus 指标（`http_requests_total`、`chat_streams_total`、`chat_first_event_seconds`、`context_compactions_total`、`tool_executions_total`、`model_fallbacks_total`），首字延迟与压缩次数是两条最容易被忽略、又最直接对应体验的曲线。
- **行为回归评测**：`evals/cases.yaml` 的用例断言的不是「回答得好不好看」，而是可机械判定的形状：**工具调用次数上限**、必含 / 禁含短语、澄清选项数量、回答长度区间；`scripts/run_eval.py` 走生产对话链路执行，可按 tag / model / baseline 过滤对比。真实调用上游会产生费用，因此不进 CI。
- **故障隔离而非重试一切**：备用模型的准入比同模型重试宽一档——5xx / 超时 / 连接错误之外，429 也切（限流常常只作用于当前模型，备用模型还有额度）；401 / 403 不切（同一套网关凭据下备用模型也会失败，只是白打一次请求），400 / 404 也不切（那是请求或模型本身的问题）。切换类别随 `fallback` 事件回传前端，用户看得见「这一轮换了模型」，但看不到异常原文。

## 7. 工程约束

- **数据库漂移检测**：CI 除了跑 `pytest`，还跑 `alembic check` —— 手改模型忘记生成迁移会当场失败；
- **测试形态**：57 个模块 / 1032 个 test 函数覆盖状态机（条件 UPDATE 的抢占语义）、压缩边界（不截断最后一条）、同步游标（空洞、墓碑、重放）、认证（会话吊销立即生效）、工具异常降级；
- **配置即代码**：`.env.example` 全量中文注释分组；生产启动时若 `AUTH_SECRET` 仍是占位值、`cookie_secure` 配置不安全、`SameSite=None` 缺 Secure，直接拒绝启动而不是带病运行；
- **部署形态**：`migrate`（一次性迁移，成功后才允许应用起来）→ `app`（FastAPI）→ `worker`（上传解析 + 沙箱回收），前端是独立静态产物交由 CDN；所有服务端口只绑回环地址，远程访问要求 SSH 隧道或带 TLS 的反向代理。

上面两段演示片（用户端 64 秒、管理端 38 秒）不是剪出来的：`scripts/demo/` 用 Playwright 驱动真实浏览器跑完整链路并 `recordVideo` 录制，再由 ffmpeg 按时间轴 mark 分档变速（等待段 2.5–6×、正片 1×）压缩成成片。截图里「退出码 0 / 耗时 1.1s」和 `ls -lh` 的输出，就是那台机器上真实跑出来的结果——不是文案。
