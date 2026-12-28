import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FileText, Clock, Wrench, CheckCircle2, ArrowRight } from 'lucide-react'
import { useAuth } from '../../auth/context/AuthContext'
import { useComplaints } from '../../complaints/context/ComplaintContext'
import ComplaintCard from '../../complaints/components/ComplaintCard'
import StatCard from '../../../shared/ui/atoms/StatCard'
import EmptyState from '../../../shared/ui/molecules/EmptyState'
import {
  sortComplaintsByNewest,
  getComplaintStats,
  getTimeGreeting
} from '../selectors/complaintSelectors'

export default function StudentDashboard() {
  const { user } = useAuth()
  const { complaints } = useComplaints()
  const [showAll, setShowAll] = useState(false)

  const sortedComplaints = useMemo(() => sortComplaintsByNewest(complaints), [complaints])
  const { total, pending, inProgress, completed } = useMemo(
    () => getComplaintStats(sortedComplaints),
    [sortedComplaints]
  )

  const displayComplaints = showAll ? sortedComplaints : sortedComplaints.slice(0, 5)
  const firstName = user?.full_name ? user.full_name.split(' ')[0] : 'Mahasiswa'

  return (
    <div className="page-wrapper">
      <div className="page-container">
        <div className="dashboard-header-row">
          <div className="dashboard-title-area">
            <span className="greeting-pill">{`${getTimeGreeting()}, ${firstName}`}</span>
            <h1 className="page-heading">Dashboard Mahasiswa</h1>
            <p className="page-subheading">
            </p>
          </div>

          <div className="dashboard-actions">
            <Link to="/user/create-complaint" className="btn-create-complaint">
              <Plus size={18} />
              <span>Buat pengaduan</span>
            </Link>
          </div>
        </div>

        <div className="stats-grid">
          <StatCard
            icon={FileText}
            title="Total pengaduan"
            value={total}
            subtitle="Semua laporan"
            colorScheme="blue"
          />
          <StatCard
            icon={Clock}
            title="Menunggu"
            value={pending}
            subtitle="Menunggu tinjauan"
            colorScheme="warning"
          />
          <StatCard
            icon={Wrench}
            title="Diproses"
            value={inProgress}
            subtitle="Dalam penanganan"
            colorScheme="info"
          />
          <StatCard
            icon={CheckCircle2}
            title="Selesai"
            value={completed}
            subtitle="Sudah ditangani"
            colorScheme="success"
          />
        </div>

        <div className="section-divider"></div>

        <div className="recent-section-header">
          <div>
            <h2 className="section-title">Pengaduan terbaru</h2>
            <p className="section-subtitle">
              {displayComplaints.length} dari {total} pengaduan · Diurutkan dari yang terbaru
            </p>
          </div>

          {total > 5 ? (
            <button
              type="button"
              className="link-view-all"
              onClick={() => setShowAll(!showAll)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit', padding: 0 }}
            >
              <span>{showAll ? 'Tampilkan lebih sedikit' : 'Lihat semua'}</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <Link to="/user/my-complaints" className="link-view-all">
              <span>Pengaduan saya</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>

        <div className="complaints-list">
          {displayComplaints.length > 0 ? (
            displayComplaints.map(comp => (
              <ComplaintCard
                key={comp.id}
                complaint={comp}
                linkPrefix="/user/complaint"
              />
            ))
          ) : (
            <EmptyState
              icon={FileText}
              title="Belum ada pengaduan"
              description="Belum ada laporan pengaduan fasilitas kampus."
              action={(
                <Link to="/user/create-complaint" className="btn-primary-blue mt-4">
                  Buat Pengaduan Sekarang
                </Link>
              )}
            />
          )}
        </div>
      </div>
    </div>
  )
}
