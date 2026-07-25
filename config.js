// Supabase & App Configuration
// สามารถใส่ Supabase URL และ Anon Key ภายในไฟล์นี้ได้โดยตรง (Internal Configuration)
// หรือ ใส่ผ่านหน้าตั้งค่า ⚙️ ในแอปพลิเคชัน (External UI Configuration)

export const SUPABASE_CONFIG = {
  // 🔹 กำหนดค่าภายในไฟล์ตรงนี้ (Internal Credentials)
  url: 'https://your-supabase-project.supabase.co',
  anonKey: 'your-supabase-anon-key',

  // ฟังก์ชันโหลดการตั้งค่า (จะดึงจาก LocalStorage ก่อน หากไม่มีจะใช้ค่าในไฟล์นี้)
  getCredentials() {
    const savedUrl = localStorage.getItem('supabase_url');
    const savedKey = localStorage.getItem('supabase_key');

    return {
      url: savedUrl && savedUrl.trim() ? savedUrl.trim() : this.url,
      anonKey: savedKey && savedKey.trim() ? savedKey.trim() : this.anonKey
    };
  },

  // ฟังก์ชันบันทึกการตั้งค่าจากภายนอก (External UI Modal)
  saveCredentials(url, key) {
    localStorage.setItem('supabase_url', url.trim());
    localStorage.setItem('supabase_key', key.trim());
  },

  // ฟังก์ชันล้างค่าการตั้งค่าเพื่อกลับไปใช้ค่าเริ่มต้นในไฟล์
  clearCredentials() {
    localStorage.removeItem('supabase_url');
    localStorage.removeItem('supabase_key');
  }
};
