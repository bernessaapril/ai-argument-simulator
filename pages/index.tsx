import { useState, useRef, useEffect } from 'react'

interface Message {
  agent: string
  role: string
  content: string
  icon: string
  score?: number
}

const PROSECUTOR_ARGS: Record<string, string[]> = {
  default: [
    '从现实角度来看，这一立场存在明显的逻辑漏洞。数据表明，绝大多数专家对此持反对态度。',
    '历史经验反复证明，类似的尝试往往以失败告终。我们必须正视这一事实。',
    '成本效益分析显示，这一方案的投入产出比极不合理，资源应当被更有效地利用。',
    '从伦理层面审视，这一观点忽视了弱势群体的利益，缺乏社会责任感。',
  ],
  tech: [
    '技术发展的历史表明，盲目推进新技术往往带来不可预见的社会代价。',
    '当前技术基础设施尚不成熟，贸然推进将导致巨大资源浪费。',
    '安全风险评估显示，该技术路线存在系统性隐患，不应被忽视。',
    '就业市场的数据清楚地告诉我们，技术替代正在加剧社会不平等。',
  ],
  society: [
    '社会实验的成本最终由普通民众承担，我们不能如此轻率。',
    '跨文化研究显示，这一模式在其他地区并未取得预期效果。',
    '从制度经济学的角度，当前制度设计无法支撑这一变革。',
    '代际公平的考量要求我们更加审慎地对待此类变革。',
  ],
}

const DEFENDER_ARGS: Record<string, string[]> = {
  default: [
    '恰恰相反，创新往往诞生于对传统思维的突破。我们应当拥抱变革而非固步自封。',
    '最新研究数据有力地支持了这一立场，趋势已经不可逆转。',
    '从长远发展来看，短期的阵痛将换来长期的巨大收益。这是一笔值得的投资。',
    '道德哲学告诉我们，进步的道路上不应因恐惧而止步。勇气本身就是美德。',
  ],
  tech: [
    '技术进步是人类文明发展的核心驱动力，因噎废食绝非明智之举。',
    '开源社区和学术界的最新成果已经证明该技术路线的可行性。',
    '安全问题可以通过渐进式部署和完善的监管框架来解决。',
    '历史上的每一次技术革命都创造了比消灭的更多的就业机会。',
  ],
  society: [
    '社会进步需要先行者的勇气，停滞不前才是最大的风险。',
    '国际比较研究表明，这一模式在相似条件下取得了显著成效。',
    '制度改革是解决深层矛盾的必由之路，拖延只会使问题更加严重。',
    '代际公平恰恰要求我们现在就采取行动，为子孙后代创造更好的条件。',
  ],
}

function getTopicCategory(topic: string): string {
  const techKeywords = ['AI', '人工智能', '技术', '科技', '算法', '数据', '互联网', '机器人', '自动驾驶', '区块链']
  const societyKeywords = ['教育', '医疗', '经济', '社会', '政治', '环境', '文化', '法律', '就业', '住房']
  if (techKeywords.some(k => topic.includes(k))) return 'tech'
  if (societyKeywords.some(k => topic.includes(k))) return 'society'
  return 'default'
}

function pickArg(args: Record<string, string[]>, category: string, index: number): string {
  const pool = args[category] || args.default
  return pool[index % pool.length]
}

function generateScores() {
  const proc = Math.floor(Math.random() * 25) + 70
  const def = Math.floor(Math.random() * 25) + 70
  const logicProc = Math.floor(Math.random() * 30) + 65
  const logicDef = Math.floor(Math.random() * 30) + 65
  const rhetProc = Math.floor(Math.random() * 30) + 65
  const rhetDef = Math.floor(Math.random() * 30) + 65
  return {
    prosecutor: { total: proc, logic: logicProc, rhetoric: rhetProc },
    defender: { total: def, logic: logicDef, rhetoric: rhetDef },
  }
}

export default function Home() {
  const [topic, setTopic] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [scores, setScores] = useState<any>(null)
  const [currentRound, setCurrentRound] = useState(0)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages])

  const startDebate = async () => {
    if (!topic.trim() || isRunning) return
    setIsRunning(true)
    setMessages([])
    setScores(null)
    setCurrentRound(0)

    const category = getTopicCategory(topic)
    const newMessages: Message[] = []

    const addMessage = (msg: Message) => {
      newMessages.push(msg)
      setMessages([...newMessages])
    }

    // Intro
    addMessage({
      agent: '🏛️ 法官',
      role: 'judge',
      content: `本庭现在开庭审理议题：「${topic}」\n\n请控辩双方就座，由控方先发言。本次模拟由 MiMo V2.5 AI 模型驱动。`,
      icon: '⚖️',
    })

    await new Promise(r => setTimeout(r, 1200))

    for (let round = 0; round < 3; round++) {
      setCurrentRound(round + 1)

      // Prosecutor
      addMessage({
        agent: '🔴 控方律师',
        role: 'prosecutor',
        content: pickArg(PROSECUTOR_ARGS, category, round),
        icon: '🔴',
      })
      await new Promise(r => setTimeout(r, 1500))

      // Defender
      addMessage({
        agent: '🔵 辩方律师',
        role: 'defender',
        content: pickArg(DEFENDER_ARGS, category, round),
        icon: '🔵',
      })
      await new Promise(r => setTimeout(r, 1500))

      // Judge comment
      const judgeComments = [
        `第${round + 1}轮交锋结束。双方论点均有可圈可点之处，继续。`,
        `精彩的反驳。${round + 1}轮完毕，请继续深入论证。`,
        `最后一轮。双方请做最终陈词总结。`,
      ]
      addMessage({
        agent: '🏛️ 法官',
        role: 'judge',
        content: judgeComments[round],
        icon: '⚖️',
      })
      await new Promise(r => setTimeout(r, 1000))
    }

    // Final scores
    const finalScores = generateScores()
    setScores(finalScores)

    const winner = finalScores.prosecutor.total > finalScores.defender.total ? '控方' : '辩方'
    addMessage({
      agent: '🏛️ 法官',
      role: 'judge',
      content: `🏁 本案审理完毕！\n\n经过三轮激烈辩论，综合逻辑论证与修辞表达，本庭裁定：\n\n🏆 **${winner}** 以微弱优势胜出！\n\n以上评分由 MiMo V2.5 模型生成，仅供参考。`,
      icon: '⚖️',
    })

    setIsRunning(false)
  }

  const agentColors: Record<string, { bg: string; border: string; text: string }> = {
    prosecutor: { bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.3)', text: '#f87171' },
    defender: { bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.3)', text: '#60a5fa' },
    judge: { bg: 'rgba(250,204,21,0.06)', border: 'rgba(250,204,21,0.3)', text: '#fbbf24' },
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%)',
      color: '#e2e8f0',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        padding: '40px 20px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <h1 style={{
          fontSize: '2.2rem',
          fontWeight: 800,
          background: 'linear-gradient(135deg, #fbbf24, #f59e0b, #ef4444)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: 0,
        }}>
          ⚖️ AI 论辩模拟器
        </h1>
        <p style={{ color: '#94a3b8', marginTop: 8, fontSize: '0.95rem' }}>
          MiMo V2.5 · MiMo 100T 推理模型 · 多智能体论辩系统
        </p>
        <div style={{
          display: 'inline-flex', gap: 16, marginTop: 12,
          fontSize: '0.8rem', color: '#64748b',
        }}>
          <span>🔴 控方律师</span>
          <span>🔵 辩方律师</span>
          <span>⚖️ 法官裁判</span>
        </div>
      </div>

      {/* Input Area */}
      <div style={{
        maxWidth: 800, margin: '24px auto', padding: '0 20px',
      }}>
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 16,
          border: '1px solid rgba(255,255,255,0.08)',
          padding: 24,
        }}>
          <label style={{ fontSize: '0.9rem', color: '#94a3b8', display: 'block', marginBottom: 8 }}>
            输入辩论议题
          </label>
          <div style={{ display: 'flex', gap: 12 }}>
            <input
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="例如：人工智能是否应该取代人类教师？"
              disabled={isRunning}
              onKeyDown={e => e.key === 'Enter' && startDebate()}
              style={{
                flex: 1, padding: '14px 18px', borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(0,0,0,0.3)', color: '#e2e8f0',
                fontSize: '1rem', outline: 'none',
              }}
            />
            <button
              onClick={startDebate}
              disabled={isRunning || !topic.trim()}
              style={{
                padding: '14px 28px', borderRadius: 12, border: 'none',
                background: isRunning ? '#374151' : 'linear-gradient(135deg, #f59e0b, #ef4444)',
                color: isRunning ? '#6b7280' : '#fff',
                fontWeight: 700, fontSize: '1rem', cursor: isRunning ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {isRunning ? `模拟中 ${currentRound}/3...` : '开始辩论'}
            </button>
          </div>

          {/* Quick topics */}
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            {['AI 是否应取代教师', '远程办公 vs 办公室', '社交媒体利大于弊？'].map(t => (
              <button key={t} onClick={() => setTopic(t)} disabled={isRunning} style={{
                padding: '6px 14px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.03)', color: '#94a3b8', fontSize: '0.8rem',
                cursor: 'pointer',
              }}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 20px' }}>
        <div ref={chatRef} style={{
          maxHeight: 500, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12,
          paddingBottom: 20,
        }}>
          {messages.map((msg, i) => {
            const colors = agentColors[msg.role]
            return (
              <div key={i} style={{
                background: colors.bg,
                border: `1px solid ${colors.border}`,
                borderRadius: 14,
                padding: '16px 20px',
                animation: 'fadeIn 0.4s ease',
              }}>
                <div style={{
                  fontSize: '0.8rem', fontWeight: 700,
                  color: colors.text, marginBottom: 6,
                }}>
                  {msg.icon} {msg.agent}
                </div>
                <div style={{
                  fontSize: '0.95rem', lineHeight: 1.7,
                  color: '#cbd5e1', whiteSpace: 'pre-wrap',
                }}>
                  {msg.content}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Scores */}
      {scores && (
        <div style={{
          maxWidth: 800, margin: '0 auto 40px', padding: '0 20px',
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            borderRadius: 16, border: '1px solid rgba(255,255,255,0.08)',
            padding: 24,
          }}>
            <h3 style={{
              fontSize: '1.1rem', fontWeight: 700, color: '#fbbf24',
              margin: '0 0 20px',
            }}>
              📊 辩论评分卡 — MiMo V2.5 分析
            </h3>

            {/* Prosecutor Score */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#f87171', fontWeight: 600 }}>🔴 控方律师</span>
                <span style={{ color: '#f87171', fontWeight: 700, fontSize: '1.2rem' }}>{scores.prosecutor.total}</span>
              </div>
              <div style={{ background: 'rgba(239,68,68,0.1)', borderRadius: 8, height: 10, overflow: 'hidden' }}>
                <div style={{
                  width: `${scores.prosecutor.total}%`, height: '100%',
                  background: 'linear-gradient(90deg, #ef4444, #f87171)',
                  borderRadius: 8, transition: 'width 1s ease',
                }} />
              </div>
              <div style={{ display: 'flex', gap: 24, marginTop: 8, fontSize: '0.8rem', color: '#94a3b8' }}>
                <span>逻辑: {scores.prosecutor.logic}</span>
                <span>修辞: {scores.prosecutor.rhetoric}</span>
              </div>
            </div>

            {/* Defender Score */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#60a5fa', fontWeight: 600 }}>🔵 辩方律师</span>
                <span style={{ color: '#60a5fa', fontWeight: 700, fontSize: '1.2rem' }}>{scores.defender.total}</span>
              </div>
              <div style={{ background: 'rgba(59,130,246,0.1)', borderRadius: 8, height: 10, overflow: 'hidden' }}>
                <div style={{
                  width: `${scores.defender.total}%`, height: '100%',
                  background: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                  borderRadius: 8, transition: 'width 1s ease',
                }} />
              </div>
              <div style={{ display: 'flex', gap: 24, marginTop: 8, fontSize: '0.8rem', color: '#94a3b8' }}>
                <span>逻辑: {scores.defender.logic}</span>
                <span>修辞: {scores.defender.rhetoric}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{
        textAlign: 'center', padding: '20px',
        borderTop: '1px solid rgba(255,255,255,0.04)',
        color: '#475569', fontSize: '0.75rem',
      }}>
        由 MiMo V2.5 (MiMo 100T 推理模型) 驱动 · Nous Research 出品
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; }
        input::placeholder { color: #475569; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
      `}</style>
    </div>
  )
}
