# 实际系统补验截图

严格版：真实iOS授权、明确模拟坐标的实际CLLocationManager；不等于实体GPS。SE为375×667/2x，Max为440×956/3x。

## se 严格复验

- [LC06-cold-start-does-not-create-candidate.png](se-strict/LC06-cold-start-does-not-create-candidate.png)
- [LC05-background-keeps-point-without-current-provenance.png](se-strict/LC05-background-keeps-point-without-current-provenance.png)
- [LC04-explicit-new-one-shot.png](se-strict/LC04-explicit-new-one-shot.png)
- [LC03-aged-current-becomes-selected.png](se-strict/LC03-aged-current-becomes-selected.png)
- [LC02-real-one-shot-current-label.png](se-strict/LC02-real-one-shot-current-label.png)
- [LC01-real-system-allow-prompt.png](se-strict/LC01-real-system-allow-prompt.png)

## max 严格复验

- [LC06-cold-start-does-not-create-candidate.png](max-strict/LC06-cold-start-does-not-create-candidate.png)
- [LC05-background-keeps-point-without-current-provenance.png](max-strict/LC05-background-keeps-point-without-current-provenance.png)
- [LC04-explicit-new-one-shot.png](max-strict/LC04-explicit-new-one-shot.png)
- [LC03-aged-current-becomes-selected.png](max-strict/LC03-aged-current-becomes-selected.png)
- [LC02-real-one-shot-current-label.png](max-strict/LC02-real-one-shot-current-label.png)
- [LC01-real-system-allow-prompt.png](max-strict/LC01-real-system-allow-prompt.png)

首轮截图在se/、max/，其中Max LC00没有明确系统错误，不作真实失败证据。蓝湖原图见[原L50](../design/L50.png)。精确视觉参数及其他原素材缺口保留。

## 最终普通生产包

- [SE启动](se-production-welcome.png)
- [Max启动](max-production-welcome.png)
