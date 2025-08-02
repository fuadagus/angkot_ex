import React from 'react';

const Profile: React.FC = () => {
    return (
        <div style={{ padding: '2rem' }}>
            <h1>Profil</h1>
            <div style={{ 
                background: '#f9f9f9', 
                padding: '2rem', 
                borderRadius: '8px',
                marginTop: '1rem'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ 
                        width: '80px', 
                        height: '80px', 
                        borderRadius: '50%', 
                        background: '#007bff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto',
                        fontSize: '2rem',
                        color: 'white'
                    }}>
                        👤
                    </div>
                    <h2 style={{ margin: '1rem 0 0.5rem 0' }}>John Doe</h2>
                    <p style={{ color: '#666', margin: 0 }}>john.doe@email.com</p>
                </div>
                
                <div style={{ borderTop: '1px solid #ddd', paddingTop: '1rem' }}>
                    <h3>Informasi Akun</h3>
                    <p><strong>Member sejak:</strong> Januari 2024</p>
                    <p><strong>Total perjalanan:</strong> 45 kali</p>
                    <p><strong>Status:</strong> Active</p>
                </div>
            </div>
        </div>
    );
};

export default Profile;
