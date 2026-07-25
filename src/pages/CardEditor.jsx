import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const CardEditor = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  
  // Card Form State
  const [slug, setSlug] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [birthdayDate, setBirthdayDate] = useState('');
  const [headline, setHeadline] = useState('');
  const [message, setMessage] = useState('');
  const [musicUrl, setMusicUrl] = useState('');

  // Photos State
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const fetchCard = async () => {
        setFetching(true);
        const { data: card, error } = await supabase
          .from('birthday_cards')
          .select('*')
          .eq('id', id)
          .single();

        if (card && !error) {
          setSlug(card.slug);
          setRecipientName(card.recipient_name);
          // Format date for datetime-local input
          const d = new Date(card.birthday_date);
          const formattedDate = d.toISOString().slice(0, 16);
          setBirthdayDate(formattedDate);
          setHeadline(card.headline);
          setMessage(card.message);
          setMusicUrl(card.music_url || '');

          // Fetch Photos
          const { data: photosData } = await supabase
            .from('birthday_photos')
            .select('*')
            .eq('card_id', id)
            .order('order_index', { ascending: true });

          if (photosData) {
            setPhotos(photosData);
          }
        } else {
          alert('Gagal mengambil data kartu: ' + (error?.message || 'Unknown error'));
          navigate('/admin');
        }
        setFetching(false);
      };

      fetchCard();
    }
  }, [id, isEditMode, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const cardPayload = {
      slug: slug.trim().toLowerCase(),
      recipient_name: recipientName.trim(),
      birthday_date: new Date(birthdayDate).toISOString(),
      headline: headline.trim(),
      message: message.trim(),
      music_url: musicUrl.trim() || null
    };

    let cardId = id;

    if (isEditMode) {
      const { error } = await supabase
        .from('birthday_cards')
        .update(cardPayload)
        .eq('id', id);

      if (error) {
        alert('Gagal menyimpan perubahan: ' + error.message);
        setLoading(false);
        return;
      }
    } else {
      const { data, error } = await supabase
        .from('birthday_cards')
        .insert([cardPayload])
        .select()
        .single();

      if (error) {
        alert('Gagal membuat kartu baru: ' + error.message);
        setLoading(false);
        return;
      }
      cardId = data.id;
    }

    setLoading(false);
    navigate('/admin');
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !isEditMode) {
      if (!isEditMode) {
        alert('Harap simpan data ucapan utama terlebih dahulu sebelum mengunggah foto.');
      }
      return;
    }

    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${id}/${Math.random()}.${fileExt}`;
    const filePath = `photos/${fileName}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('birthday-assets')
      .upload(filePath, file);

    if (uploadError) {
      alert('Gagal mengunggah foto: ' + uploadError.message);
      setUploading(false);
      return;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('birthday-assets')
      .getPublicUrl(filePath);

    // Save metadata to database
    const { data: photoRecord, error: dbError } = await supabase
      .from('birthday_photos')
      .insert([{
        card_id: id,
        photo_url: publicUrl,
        caption: '',
        order_index: photos.length
      }])
      .select()
      .single();

    if (dbError) {
      alert('Gagal menyimpan referensi foto ke database: ' + dbError.message);
    } else if (photoRecord) {
      setPhotos([...photos, photoRecord]);
    }
    setUploading(false);
  };

  const handlePhotoDelete = async (photoId, photoUrl) => {
    if (!window.confirm('Hapus foto ini?')) return;

    // Delete database record
    const { error: dbError } = await supabase
      .from('birthday_photos')
      .delete()
      .eq('id', photoId);

    if (dbError) {
      alert('Gagal menghapus data foto: ' + dbError.message);
      return;
    }

    // Extract path from publicUrl to delete from storage
    // Example url: https://xxxx.supabase.co/storage/v1/object/public/birthday-assets/photos/id/file.png
    try {
      const urlParts = photoUrl.split('/birthday-assets/');
      if (urlParts.length > 1) {
        const storagePath = urlParts[1];
        await supabase.storage.from('birthday-assets').remove([storagePath]);
      }
    } catch (e) {
      console.error('Storage deletion failed:', e);
    }

    setPhotos(photos.filter(p => p.id !== photoId));
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ color: 'var(--text-secondary)' }}>
        Loading data editor...
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <Link to="/admin" className="btn-secondary" style={{ padding: '8px 12px' }}>
          <ArrowLeft size={16} /> Kembali
        </Link>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'white' }}>
          {isEditMode ? 'Edit Kartu Ucapan' : 'Buat Ucapan Baru'}
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
        {/* Form Details */}
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Nama Penerima Ulang Tahun
              </label>
              <input
                type="text"
                className="glass-input"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                required
                placeholder="Contoh: Sarah Angelina"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Slug URL (Hanya huruf kecil, angka, strip)
              </label>
              <input
                type="text"
                className="glass-input"
                value={slug}
                onChange={(e) => setSlug(e.target.value.replace(/[^a-zA-Z0-9-]/g, ''))}
                required
                placeholder="Contoh: sarah-21"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Tanggal & Waktu Ulang Tahun
              </label>
              <input
                type="datetime-local"
                className="glass-input"
                value={birthdayDate}
                onChange={(e) => setBirthdayDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Link Lagu Latar Belakang (Direct URL / MP3)
              </label>
              <input
                type="url"
                className="glass-input"
                value={musicUrl}
                onChange={(e) => setMusicUrl(e.target.value)}
                placeholder="https://example.com/song.mp3"
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Headline Ucapan
            </label>
            <input
              type="text"
              className="glass-input"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              required
              placeholder="Contoh: Happy Birthday yang ke-21! 🎉"
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Pesan Surat Utama
            </label>
            <textarea
              className="glass-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={6}
              placeholder="Tuliskan ucapan dan pesan spesial yang panjang di sini..."
              style={{ resize: 'vertical' }}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            <Save size={18} /> {loading ? 'Menyimpan...' : 'Simpan Data Ucapan'}
          </button>
        </form>

        {/* Photo Manager (Only active in Edit Mode) */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'white', marginBottom: '16px' }}>
            Kelola Foto Galeri
          </h2>

          {!isEditMode ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              * Silakan simpan data ucapan utama terlebih dahulu agar dapat mengunggah foto.
            </p>
          ) : (
            <div>
              <div style={{ marginBottom: '24px' }}>
                <label className="btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex' }}>
                  <Plus size={18} /> {uploading ? 'Mengunggah...' : 'Tambah Foto'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={uploading}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {photos.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', padding: '32px' }}>
                  Belum ada foto yang diunggah.
                </p>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                  gap: '16px'
                }}>
                  {photos.map((photo) => (
                    <div key={photo.id} style={{
                      position: 'relative',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      height: '120px',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                      <img
                        src={photo.photo_url}
                        alt="Preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      
                      <button
                        onClick={() => handlePhotoDelete(photo.id, photo.photo_url)}
                        style={{
                          position: 'absolute',
                          top: '6px',
                          right: '6px',
                          background: 'rgba(239, 68, 68, 0.9)',
                          border: 'none',
                          color: 'white',
                          borderRadius: '6px',
                          width: '28px',
                          height: '28px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
