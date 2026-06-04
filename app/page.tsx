'use client'

import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'

type Application = {
  id: number
  company: string
  status: string
  salary_expectation: string
  created_at: string
}

const statusConfig: Record<string, { color: string; bg: string }> = {
  Applied: { color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  Interview: { color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
  Offer: { color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
  Rejected: { color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
}

export default function Home() {
  const [applications, setApplications] = useState<Application[]>([])
  const [company, setCompany] = useState('')
  const [salary, setSalary] = useState('')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchApplications()
  }, [])

  async function fetchApplications() {
    const { data } = await supabase
      .from('applications')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setApplications(data)
  }

  async function addApplication() {
    if (!company) return
    await supabase.from('applications').insert([{
      company,
      salary_expectation: salary,
    }])
    setCompany('')
    setSalary('')
    setShowForm(false)
    fetchApplications()
  }

  async function updateStatus(id: number, status: string) {
    await supabase.from('applications').update({ status }).eq('id', id)
    fetchApplications()
  }

  async function deleteApplication(id: number) {
    await supabase.from('applications').delete().eq('id', id)
    fetchApplications()
  }

  const stats = {
    total: applications.length,
    interview: applications.filter(a => a.status === 'Interview').length,
    offer: applications.filter(a => a.status === 'Offer').length,
    rejected: applications.filter(a => a.status === 'Rejected').length,
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-8 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Syncly</h1>
          <p className="text-gray-400 text-sm">Job Application Tracker</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm hover:bg-gray-700 transition"
        >
          + New Application
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, color: 'text-gray-900' },
            { label: 'Interview', value: stats.interview, color: 'text-gray-900' },
            { label: 'Offer', value: stats.offer, color: 'text-gray-900' },
            { label: 'Rejected', value: stats.rejected, color: 'text-gray-900' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-xl p-5 shadow-sm border">
              <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">New Application</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <input
                className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                placeholder="Company name"
                value={company}
                onChange={e => setCompany(e.target.value)}
              />
              <input
                className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                placeholder="Salary expectation (e.g. $80k)"
                value={salary}
                onChange={e => setSalary(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={addApplication}
                className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm hover:bg-gray-700 transition"
              >
                Add
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 px-5 py-2 rounded-lg text-sm hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Applications */}
        <div className="space-y-3">
          {applications.map(app => (
            <div key={app.id} className="bg-white rounded-xl shadow-sm border p-5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{app.company}</h3>
                  {app.salary_expectation && (
                    <p className="text-gray-400 text-sm mt-0.5">{app.salary_expectation}</p>
                  )}
                  <p className="text-gray-300 text-xs mt-1">
                    {new Date(app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusConfig[app.status]?.bg} ${statusConfig[app.status]?.color}`}>
                    {app.status}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 mt-4 flex-wrap">
                {['Applied', 'Interview', 'Offer', 'Rejected'].map(status => (
                  <button
                    key={status}
                    onClick={() => updateStatus(app.id, status)}
                    className={`text-xs px-3 py-1 border rounded-full transition ${app.status === status ? 'bg-gray-900 text-white border-gray-900' : 'hover:bg-gray-50'}`}
                  >
                    {status}
                  </button>
                ))}
                <button
                  onClick={() => deleteApplication(app.id)}
                  className="text-xs px-3 py-1 border border-red-200 text-red-400 rounded-full hover:bg-red-50 transition ml-auto"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {applications.length === 0 && (
            <div className="text-center py-16 text-gray-300">
              <p className="text-5xl mb-4">📋</p>
              <p>No applications yet. Add your first one!</p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}