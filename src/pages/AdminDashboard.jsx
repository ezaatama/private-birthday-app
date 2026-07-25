import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Plus, Trash2, Edit, ExternalLink, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const AdminDashboard = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCards = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('birthday_cards')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCards(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus halaman ucapan ini?')) return;

    const { error } = await supabase
      .from('birthday_cards')
      .delete()
      .eq('id', id);

    if (!error) {
      setCards(cards.filter(card => card.id !== id));
    } else {
      alert('Gagal menghapus kartu: ' + error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', color: 'var(--accent-pink)' }}>
            Admin Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Kelola halaman ucapan ulang tahun interaktif</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/admin/cards/new" className="btn-primary">
            <Plus size={18} /> Buat Ucapan Baru
          </Link>
          <button onClick={handleLogout} className="btn-secondary">
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </div>

      {/* Main Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px', color: 'var(--text-secondary)' }}>
          Loading cards...
        </div>
      ) : cards.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '64px 24px' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>Belum ada kartu ucapan yang dibuat.</p>
          <Link to="/admin/cards/new" className="btn-primary">
            Mulai Buat Sekarang
          </Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          {cards.map((card) => (
            <div key={card.id} className="glass-panel" style={{ padding: '24px', position: 'relative' }}>
              <h3 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.4rem',
                color: 'white',
                marginBottom: '8px'
              }}>
                {card.recipient_name}
              </h3>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--text-secondary)',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                <Calendar size={14} />
                <span>{new Date(card.birthday_date).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}</span>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                color: 'var(--accent-cyan)',
                marginBottom: '20px',
                wordBreak: 'break-all'
              }}>
                Slug: <strong>/{card.slug}</strong>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link to={`/admin/cards/${card.id}/edit`} className="btn-secondary" style={{ padding: '8px 12px', fontSize: '0.85rem' }}>
                    <Edit size={14} /> Edit
                  </Link>
                  <button onClick={() => handleDelete(card.id)} className="btn-danger" style={{ padding: '8px 12px', fontSize: '0.85rem' }}>
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>

                <Link to={`/${card.slug}`} target="_blank" className="btn-primary" style={{ padding: '8px 12px', fontSize: '0.85rem' }}>
                  Lihat <ExternalLink size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
