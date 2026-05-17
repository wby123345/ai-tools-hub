import { useState, useMemo, useEffect } from 'react'
import tools from './data/tools.json'

const categories = ['全部', '文本生成', '图像生成', '视频生成', '代码助手', '音频工具', '办公效率']
const star = (r) => '★'.repeat(Math.floor(r)) + (r % 1 >= 0.5 ? '½' : '')

const priceColors = {
  '免费': 'bg-green-500/15 text-green-400',
  '付费': 'bg-orange-500/15 text-orange-400',
  '免费+付费': 'bg-blue-500/15 text-blue-400',
}

const seedReviews = [
  { id: 1, toolId: 1, userName: '开发者小陈', rating: 5, comment: 'GPT-4 的代码能力确实强，日常开发效率提升了一倍。', date: '2026-05-10' },
  { id: 2, toolId: 1, userName: '设计师大李', rating: 4, comment: '写文案很好用，但偶尔会编造事实需要注意。', date: '2026-05-08' },
  { id: 3, toolId: 2, userName: '研究员小王', rating: 5, comment: '分析论文太强了，200K上下文真的够用。', date: '2026-05-12' },
  { id: 4, toolId: 5, userName: '插画师阿明', rating: 5, comment: '出图质量业界天花板，就是价格不便宜。', date: '2026-05-09' },
  { id: 5, toolId: 11, userName: '全栈老张', rating: 5, comment: '代码补全准确率高，写单元测试尤其好用。', date: '2026-05-11' },
  { id: 6, toolId: 12, userName: '独立开发者', rating: 5, comment: '换 Cursor 之后再也回不去 VSCode 了。', date: '2026-05-13' },
  { id: 7, toolId: 12, userName: '大学生小刘', rating: 4, comment: 'Tab 补全很智能，但 Composer 有时会改错文件。', date: '2026-05-07' },
  { id: 8, toolId: 18, userName: '自由撰稿人', rating: 5, comment: '搜索质量远超传统搜索引擎，引用来源功能很赞。', date: '2026-05-14' },
  { id: 9, toolId: 4, userName: '后端小王', rating: 5, comment: 'API 价格是真的低，推理能力不输 GPT-4。', date: '2026-05-12' },
  { id: 10, toolId: 14, userName: '播客主播', rating: 4, comment: '中文语音克隆效果很好，免费额度够用。', date: '2026-05-06' },
  { id: 11, toolId: 8, userName: '视频创作者', rating: 4, comment: 'Gen-4 模型进步很大，绿幕抠像功能很实用。', date: '2026-05-03' },
  { id: 12, toolId: 15, userName: '音乐爱好者', rating: 5, comment: '生成的歌曲质量超出预期，已经用它做了好几首 Demo。', date: '2026-05-15' },
]

function loadReviews() {
  try {
    const saved = localStorage.getItem('ai-tools-reviews')
    if (saved) return JSON.parse(saved)
  } catch {}
  localStorage.setItem('ai-tools-reviews', JSON.stringify(seedReviews))
  return seedReviews
}

export default function App() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('全部')
  const [pricing, setPricing] = useState('全部')
  const [sort, setSort] = useState('default')
  const [selected, setSelected] = useState(null)
  const [compareIds, setCompareIds] = useState([])
  const [showCompare, setShowCompare] = useState(false)
  const [reviews, setReviews] = useState(loadReviews)
  const [reviewForm, setReviewForm] = useState({ userName: '', rating: 5, comment: '' })

  useEffect(() => {
    localStorage.setItem('ai-tools-reviews', JSON.stringify(reviews))
  }, [reviews])

  const getReviewCount = (toolId) => reviews.filter((r) => r.toolId === toolId).length
  const getAvgRating = (toolId) => {
    const rs = reviews.filter((r) => r.toolId === toolId)
    if (rs.length === 0) return 0
    return rs.reduce((s, r) => s + r.rating, 0) / rs.length
  }

  const filtered = useMemo(() => {
    let list = tools.filter((t) => {
      if (category !== '全部' && t.category !== category) return false
      if (pricing !== '全部' && !t.pricing.includes(pricing)) return false
      if (search) {
        const s = search.toLowerCase()
        if (!t.name.toLowerCase().includes(s) && !t.description.includes(s) && !t.tags.some((tag) => tag.includes(s))) return false
      }
      return true
    })
    if (sort === 'rating') list = [...list].sort((a, b) => getAvgRating(b.id) - getAvgRating(a.id))
    if (sort === 'reviews') list = [...list].sort((a, b) => getReviewCount(b.id) - getReviewCount(a.id))
    return list
  }, [search, category, pricing, sort, reviews])

  const compareTools = tools.filter((t) => compareIds.includes(t.id))

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : prev.length < 3 ? [...prev, id] : prev
    )
  }

  const submitReview = (e) => {
    e.preventDefault()
    if (!reviewForm.comment.trim()) return
    const newReview = {
      id: Date.now(),
      toolId: selected.id,
      userName: reviewForm.userName.trim() || '匿名用户',
      rating: reviewForm.rating,
      comment: reviewForm.comment.trim(),
      date: new Date().toISOString().slice(0, 10),
    }
    setReviews((prev) => [...prev, newReview])
    setReviewForm({ userName: '', rating: 5, comment: '' })
  }

  const toolReviews = selected ? reviews.filter((r) => r.toolId === selected.id).sort((a, b) => b.date.localeCompare(a.date)) : []

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-gray-950/80 backdrop-blur border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            AI Tools Hub
          </h1>
          <div className="flex items-center gap-3">
            {compareIds.length > 0 && (
              <button
                onClick={() => setShowCompare(true)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 text-sm font-medium hover:bg-emerald-500 hover:text-white transition-all"
              >
                对比 ({compareIds.length})
              </button>
            )}
            <input
              className="w-64 px-4 py-2 rounded-lg bg-gray-900 border border-gray-700 text-sm focus:outline-none focus:border-emerald-500 transition-colors placeholder:text-gray-500"
              placeholder="搜索工具名称、标签..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* Category Tabs */}
      <div className="max-w-7xl mx-auto px-4 pt-6 pb-2">
        <div className="flex gap-2 flex-wrap">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                category === c
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                  : 'bg-gray-900 text-gray-400 border border-gray-800 hover:text-gray-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Filters bar */}
      <div className="max-w-7xl mx-auto px-4 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{filtered.length} 个工具</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="text-xs bg-gray-900 border border-gray-800 rounded-md px-2 py-1 text-gray-400 focus:outline-none focus:border-emerald-500"
          >
            <option value="default">默认排序</option>
            <option value="rating">评分最高</option>
            <option value="reviews">评价最多</option>
          </select>
        </div>
        <div className="flex gap-2">
          {['全部', '免费', '付费', '免费+付费'].map((p) => (
            <button
              key={p}
              onClick={() => setPricing(p)}
              className={`px-3 py-1 rounded-md text-xs transition-all ${
                pricing === p
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Tool Grid */}
      <div className="max-w-7xl mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tool) => {
            const checked = compareIds.includes(tool.id)
            const avg = getAvgRating(tool.id)
            const count = getReviewCount(tool.id)
            return (
              <div
                key={tool.id}
                className={`group rounded-xl border transition-all duration-200 ${
                  checked
                    ? 'bg-emerald-500/5 border-emerald-500/50'
                    : 'bg-gray-900 border-gray-800 hover:border-gray-700 hover:bg-gray-850'
                }`}
              >
                <div onClick={() => setSelected(tool)} className="cursor-pointer p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                      {tool.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs shrink-0 ml-2">
                      {count > 0 && (
                        <span className="text-yellow-500">{star(avg)} {avg.toFixed(1)}</span>
                      )}
                      {count > 0 && (
                        <span className="text-gray-600">({count})</span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-400 mb-3 line-clamp-2">{tool.description}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${priceColors[tool.pricing]}`}>
                      {tool.pricing}
                    </span>
                    {tool.tags.map((tag) => (
                      <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-500">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="px-5 pb-3">
                  <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer hover:text-gray-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCompare(tool.id)}
                      className="accent-emerald-500"
                    />
                    加入对比
                  </label>
                </div>
              </div>
            )
          })}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg mb-2">没有找到匹配的工具</p>
            <p className="text-sm">试试其他关键词或筛选条件</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12 bg-black/60 backdrop-blur-sm overflow-y-auto"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-gray-900 border border-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">{selected.name}</h2>
              <div className="flex items-center gap-1 text-yellow-500 text-sm">
                {getReviewCount(selected.id) > 0 ? (
                  <>
                    {star(getAvgRating(selected.id))}
                    <span className="text-white ml-1">{getAvgRating(selected.id).toFixed(1)}</span>
                    <span className="text-gray-500 ml-1">({getReviewCount(selected.id)}条评价)</span>
                  </>
                ) : (
                  <span className="text-gray-600">暂无评价</span>
                )}
              </div>
            </div>
            <p className="text-gray-300 mb-5">{selected.description}</p>

            <div className="flex gap-2 mb-5">
              <span className={`text-xs px-2 py-1 rounded-full ${priceColors[selected.pricing]}`}>
                {selected.pricing}
              </span>
              <span className="text-xs px-2 py-1 rounded-full bg-gray-800 text-gray-400">
                {selected.category}
              </span>
            </div>

            <div className="mb-3">
              <h4 className="text-sm font-semibold text-gray-200 mb-2">核心功能</h4>
              <div className="flex flex-wrap gap-2">
                {selected.features.map((f) => (
                  <span key={f} className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 text-gray-300 border border-gray-700">{f}</span>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <h4 className="text-sm font-semibold text-gray-200 mb-2">支持平台</h4>
              <div className="flex flex-wrap gap-2">
                {selected.platforms.map((p) => (
                  <span key={p} className="text-xs px-3 py-1.5 rounded-lg bg-gray-800/50 text-gray-400">{p}</span>
                ))}
              </div>
            </div>

            {selected.bestFor && (
              <div className="mb-5">
                <h4 className="text-sm font-semibold text-gray-200 mb-1">最适合</h4>
                <p className="text-sm text-gray-400">{selected.bestFor}</p>
              </div>
            )}

            {/* Reviews Section */}
            <div className="border-t border-gray-800 pt-5 mb-5">
              <h4 className="text-sm font-semibold text-gray-200 mb-4">
                用户评价 ({toolReviews.length})
              </h4>

              {/* Review Form */}
              <form onSubmit={submitReview} className="mb-5 p-4 rounded-xl bg-gray-800/50 border border-gray-800">
                <div className="flex items-center gap-3 mb-3">
                  <input
                    className="flex-1 px-3 py-1.5 rounded-md bg-gray-900 border border-gray-700 text-sm text-gray-200 focus:outline-none focus:border-emerald-500 placeholder:text-gray-600"
                    placeholder="你的昵称（选填）"
                    value={reviewForm.userName}
                    onChange={(e) => setReviewForm((f) => ({ ...f, userName: e.target.value }))}
                  />
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                        className={`text-lg transition-colors ${
                          n <= reviewForm.rating ? 'text-yellow-500' : 'text-gray-700 hover:text-yellow-700'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  className="w-full px-3 py-2 rounded-md bg-gray-900 border border-gray-700 text-sm text-gray-200 focus:outline-none focus:border-emerald-500 placeholder:text-gray-600 resize-none"
                  rows={2}
                  placeholder="分享你的使用体验..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                />
                <button
                  type="submit"
                  disabled={!reviewForm.comment.trim()}
                  className="mt-2 px-4 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 text-sm font-medium hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  发布评价
                </button>
              </form>

              {/* Review List */}
              {toolReviews.length === 0 ? (
                <p className="text-sm text-gray-600 text-center py-4">还没有评价，来写第一条吧</p>
              ) : (
                <div className="space-y-3">
                  {toolReviews.map((r) => (
                    <div key={r.id} className="p-3 rounded-xl bg-gray-800/30 border border-gray-800/50">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-300">{r.userName}</span>
                          <span className="text-yellow-500 text-xs">{star(r.rating)}</span>
                        </div>
                        <span className="text-xs text-gray-600">{r.date}</span>
                      </div>
                      <p className="text-sm text-gray-400">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <a
              href={selected.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-3 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 font-medium hover:bg-emerald-500 hover:text-white transition-all"
            >
              访问官网
            </a>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {showCompare && compareTools.length >= 2 && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20 bg-black/60 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowCompare(false)}
        >
          <div
            className="bg-gray-900 border border-gray-800 rounded-2xl max-w-5xl w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">工具对比</h2>
              <button
                onClick={() => setShowCompare(false)}
                className="text-gray-500 hover:text-white transition-colors text-xl leading-none"
              >
                ✕
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left py-3 pr-4 text-gray-500 font-medium w-28 shrink-0">对比项</th>
                    {compareTools.map((t) => {
                      const avg = getAvgRating(t.id)
                      const count = getReviewCount(t.id)
                      return (
                        <th key={t.id} className="text-left py-3 px-4 min-w-[180px]">
                          <div className="text-white font-semibold text-base">{t.name}</div>
                          <div className="text-yellow-500 text-xs mt-0.5">
                            {count > 0 ? `${star(avg)} ${avg.toFixed(1)} (${count}条)` : '暂无评价'}
                          </div>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/50">
                  {[
                    { label: '价格', key: 'pricing' },
                    { label: '类别', key: 'category' },
                    { label: '最适合', key: 'bestFor' },
                  ].map((row) => (
                    <tr key={row.key}>
                      <td className="py-3 pr-4 text-gray-500 font-medium align-top">{row.label}</td>
                      {compareTools.map((t) => (
                        <td key={t.id} className="py-3 px-4 text-gray-300 align-top">{t[row.key]}</td>
                      ))}
                    </tr>
                  ))}

                  <tr>
                    <td className="py-3 pr-4 text-gray-500 font-medium align-top">核心功能</td>
                    {compareTools.map((t) => (
                      <td key={t.id} className="py-3 px-4 align-top">
                        <div className="flex flex-wrap gap-1">
                          {t.features.map((f) => (
                            <span key={f} className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700">{f}</span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 text-gray-500 font-medium align-top">支持平台</td>
                    {compareTools.map((t) => (
                      <td key={t.id} className="py-3 px-4 align-top">
                        <div className="flex flex-wrap gap-1">
                          {t.platforms.map((p) => (
                            <span key={p} className="text-xs px-2 py-0.5 rounded bg-gray-800/50 text-gray-400">{p}</span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 text-gray-500 font-medium align-top">简介</td>
                    {compareTools.map((t) => (
                      <td key={t.id} className="py-3 px-4 text-gray-400 align-top">{t.description}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showCompare && compareTools.length < 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setShowCompare(false)}
        >
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-gray-300 mb-4">请至少选择 2 个工具进行对比</p>
            <button
              onClick={() => setShowCompare(false)}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
            >
              好的
            </button>
          </div>
        </div>
      )}

      <footer className="max-w-7xl mx-auto px-4 py-8 border-t border-gray-800 text-center text-sm text-gray-600">
        AI Tools Hub — 发现最适合你的 AI 工具
      </footer>
    </div>
  )
}
