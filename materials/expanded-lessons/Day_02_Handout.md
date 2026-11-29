# Day 02 — Income and Cross Elasticities

## 需求收入与交叉弹性
11月30日 · 辅导 · Ch 8 · AS 拓展（上届考纲未明确列出）

> 自编备考讲义；以往届范围与 AS 知识体系为基础。本届具体考纲及赛制须核实。

## 学习目标 Learning Objectives

- [ ] 区分收入变化与其他商品价格变化
- [ ] 正确用弹性符号判断商品关系
- [ ] 巩固 PED

---

## 核心词汇 Key Vocabulary

| English | 中文 |
|---|---|
| Income elasticity of demand (YED) | 需求收入弹性 |
| cross elasticity of demand (XED) | 需求交叉弹性 |
| normal good | 正常品 |
| inferior good | 低档品 |
| substitutes | 替代品 |
| complements | 互补品 |

---

## 01 / 收入改变需求

**情境**：每月可支配收入由1000变1200元。某人原本买10份普通方便食品，现在买8份；同时购买水果由10份变13份。收入增加并不意味着所有商品需求均增加。前者在这一收入区间是低档品，后者是正常品。

$$YED=\frac{\%\Delta Q_d}{\%\Delta Y}$$

分别计算：收入增加20%，方便食品需求下降20%，YED=−1；水果需求增加30%，YED=1.5。保持价格不变，因此是需求曲线移动，不是沿曲线移动。

![正常品收入上涨：需求右移；图中其他条件保持不变。](../assets/demand_right.svg)

*图解：正常品收入上涨：需求右移；图中其他条件保持不变。*


![低档品收入上涨：需求左移。](../assets/demand_left.svg)

*图解：低档品收入上涨：需求左移。*


### 原理与条件 Concept notes

工资上涨后，一些人买更多新衣服，另一些人减少购买廉价代餐。

YED measures the responsiveness of demand to a change in income. YED = %ΔQd / %Δincome，商品自身价格等因素不变。

收入变化使需求曲线整体移动。

YED > 0 是正常品，YED < 0 是低档品（不是质量差，而是在特定收入区间需求随收入增加而下降）。

YED = 0 表示收入变化对需求无影响。

---

## 02 / 必需品与奢侈品

|YED|分类|收入增加10%时的示例|
|---|---|---|
|负值|Inferior good 低档品|YED=−0.5，需求约减5%|
|0|收入不敏感|需求不变|
|0与1之间|Normal necessity 正常必需品|YED=0.4，需求约增4%|
|1|Unit income elastic|需求增10%|
|大于1|Income-elastic normal good|YED=2，需求约增20%|

这里的 luxury 是经济学分类，不一定指昂贵品牌；同一种商品对不同群体可能属于不同类别。负值绝不可先取绝对值再分类。

### 原理与条件 Concept notes

正常品中，0 < YED < 1 常称收入缺乏弹性的必需品；YED > 1 常称收入富有弹性的奢侈品；YED = 1 为单位收入弹性。

某商品对不同收入群体可有不同 YED。

不能把 PED 的判断标准直接套用到 YED：PED 通常取绝对值分类，而 YED 正负号本身有经济含义。

---

## 03 / 其他商品的价格

$$XED_{A,B}=\frac{\%\Delta Q_{d,A}}{\%\Delta P_B}$$

替代品（Substitutes）：电影院票价上涨，消费者改去看其他娱乐项目，其他项目需求增加。互补品（Complements）：游戏主机价格上涨，新购主机减少，相关游戏的需求可能减少。两种情况下，变化发生在 A 商品的需求曲线上，而非 A 商品自身价格上。

|A 的需求反应（B 涨价）|XED 符号|关系|
|---|---|---|
|增加|正|替代|
|减少|负|互补|
|不变或很小|零或接近零|关系弱|

![替代品价格上涨时，本商品需求可能右移。](../assets/demand_right.svg)

*图解：替代品价格上涨时，本商品需求可能右移。*


### 原理与条件 Concept notes

XED measures how demand for one good responds to a change in the price of another good. XED(A,B) = %ΔQd(A) / %ΔP(B)。

例如咖啡涨价，消费者改买茶，茶需求曲线右移，XED 为正。

打印机涨价后购买者减少，墨盒需求可能减少，XED 为负。

接近0表示两者关系很弱。

XED(A,B) 与 XED(B,A) 不必相等。

### 互动实验 Interactive Lab

<!-- IEO_LAB:day-02 -->

先尝试改变参数，再观察计算和图像。

具体交互规格与验证样例见 [本课互动定义](./Day_02_Interaction.json)。

---

## 04 / 如何识别考题

先在草稿上写「谁的数量 / 谁的变化」。例如牛奶价格涨10%，牛奶销量减5%，咖啡销量减2%。前一组 PED=−0.5，后一组 XED(咖啡,牛奶)=−0.2。不能用咖啡自己的价格作为后一组分母。

|指标|分母变化|符号有什么用|
|---|---|---|
|PED|自身价格|通常负，分类看绝对值|
|YED|消费者收入|正负区分正常品与低档品|
|XED|另一商品价格|正负区分替代与互补|

### 原理与条件 Concept notes

先问分母改变的是谁：本商品价格是 PED，收入是 YED，另一商品价格是 XED。

再问是沿曲线移动还是曲线移动：本商品价格变动通常沿曲线，收入与其他商品价格变动通常移动曲线。

注意替代品的价格变化和本商品供给变化是两个不同事件。

---

## 分步骤例题 Worked Examples

### Example 1

**步骤 1**：家庭收入从5000增至6000元，外卖购买量由20变26次。

**步骤 2**：收入+20%，需求量+30%，YED=1.5，正常且收入富有弹性。

**步骤 3**：不能由此判断外卖的 PED。

### Example 2

**步骤 1**：咖啡价格上涨25%，茶的需求量增加10%。

**步骤 2**：XED(茶,咖啡)=0.4，两者是替代品。

**步骤 3**：若打印机价格下降20%、墨盒需求量上升30%，XED=−1.5，两者互补。


---

## 常见错误 Common Mistakes

- 低档品不等于劣效品（demerit good）。
- 不要把负 XED 当作缺乏弹性。
- 分子必须是 A 商品需求量变化，分母是 B 商品价格变化。

---

## 本课总结 Lesson Summary

**核心结论：** 分母决定指标；YED 正负判断正常品/低档品，XED 正负判断替代/互补。

合上讲义，试着用自己的话说明本课公式或因果关系。若不能解释，再回到对应模块，而不是全文重读。

---

## 随堂检测 Quick Check

先独立回答，提交后再查看答案。以下为自编题，不是官方真题。


1. 收入增加10%，某商品需求减少3%，YED 多少？
2. 公交价格上涨、地铁需求增加，两者关系？
3. 收入上涨使正常品的需求曲线如何变？

### 应用选择题 Application MCQ

Income rises by 10% and demand for a good falls by 5%. Which conclusion follows?

收入增加10%，某商品需求减少5%。可得出哪项结论？

**A.** It is a normal good.

它是正常品。

**B.** It is a demerit good.

它是劣效品。

**C.** It is an inferior good in this income range.

它在该收入区间是低档品。

**D.** Its PED equals −0.5.

其需求价格弹性等于−0.5。

<!-- IEO_QUIZ:d02-application -->
