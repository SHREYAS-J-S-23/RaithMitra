import { useEffect, useState } from "react"
import api from "../api/axiosInstance"

const DiseaseHistory = () => {
  const [logs,    setLogs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/disease-logs")
        setLogs(res.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  const severityColor = (s) => {
    if (s === "None")   return "bg-green-100 text-green-700"
    if (s === "Medium") return "bg-yellow-100 text-yellow-700"
    return "bg-red-100 text-red-700"
  }

  const confidenceColor = (c) => {
    if (c >= 85) return "bg-green-500"
    if (c >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  const total    = logs.length
  const diseased = logs.filter(l => !l.predictedDisease?.toLowerCase().includes("healthy")).length
  const healthy  = total - diseased

  if (loading) return <div className="p-8 text-center text-gray-500">Loading history...</div>

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-teal-800 mb-6">🦠 Disease Detection History</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-teal-700 text-white rounded-xl p-4 text-center">
          <div className="text-3xl font-bold">{total}</div>
          <div className="text-sm mt-1">Total Scans</div>
        </div>
        <div className="bg-red-600 text-white rounded-xl p-4 text-center">
          <div className="text-3xl font-bold">{diseased}</div>
          <div className="text-sm mt-1">Diseases Found</div>
        </div>
        <div className="bg-green-600 text-white rounded-xl p-4 text-center">
          <div className="text-3xl font-bold">{healthy}</div>
          <div className="text-sm mt-1">Healthy Scans</div>
        </div>
      </div>

      {logs.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">🌿</div>
          <p className="text-lg">No disease scans yet.</p>
          <p className="text-sm mt-2">Go to Disease Detector and scan a leaf to see history here.</p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {logs.map((log) => (
          <div key={log._id} className="bg-white rounded-xl shadow p-4">
            <div className="flex gap-4 items-start">
              {log.imageUrl
                ? <img src={log.imageUrl} alt="leaf" className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
                : <div className="w-20 h-20 bg-green-100 rounded-lg flex items-center justify-center text-3xl flex-shrink-0">🌿</div>
              }
              <div className="flex-1">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="font-bold text-gray-800">{log.predictedDisease}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${severityColor(log.severity)}`}>
                    {log.severity} Severity
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  🌾 {log.cropName} · 📅 {new Date(log.date).toLocaleDateString("en-IN")}
                </p>
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Confidence</span><span>{log.confidence}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className={`h-2 rounded-full ${confidenceColor(log.confidence)}`} style={{ width: `${log.confidence}%` }} />
                  </div>
                </div>
                <button
                  onClick={() => setExpanded(expanded === log._id ? null : log._id)}
                  className="mt-3 text-sm text-teal-700 font-semibold hover:underline"
                >
                  {expanded === log._id ? "▲ Hide Treatment" : "▼ Show Treatment"}
                </button>
                {expanded === log._id && (
                  <div className="mt-2 p-3 bg-green-50 rounded-lg text-sm text-gray-700">
                    💊 {log.treatment}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DiseaseHistory
