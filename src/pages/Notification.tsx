import React from 'react';

const Notification: React.FC = () => {
    return (
        <div style={{ padding: '2rem' }}>
            <h1>Notifikasi</h1>
            <div style={{ marginTop: '1rem' }}>
                <div style={{ 
                    background: '#f9f9f9', 
                    padding: '1rem', 
                    marginBottom: '1rem',
                    borderRadius: '8px',
                    borderLeft: '4px solid #007bff'
                }}>
                    <h3>Angkot Route Update</h3>
                    <p>Rute angkot 01 mengalami perubahan jadwal</p>
                    <small style={{ color: '#666' }}>2 jam yang lalu</small>
                </div>
                <div style={{ 
                    background: '#f9f9f9', 
                    padding: '1rem', 
                    marginBottom: '1rem',
                    borderRadius: '8px',
                    borderLeft: '4px solid #28a745'
                }}>
                    <h3>Welcome!</h3>
                    <p>Selamat datang di AngkoTrack</p>
                    <small style={{ color: '#666' }}>1 hari yang lalu</small>
                </div>
            </div>
        </div>
    );
};

export default Notification;
