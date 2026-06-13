import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Input, Form, Switch, Spin, message } from 'antd';
import { ArrowLeft, Upload, UserCircle } from 'lucide-react';
import { api } from '../../api/index';

export default function CharacterImageCreator() {
  const { scenarioId } = useParams();
  const sid = parseInt(scenarioId || '0', 10);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [isCulprit, setIsCulprit] = useState(false);
  const [form] = Form.useForm();

  const createMutation = useMutation({
    mutationFn: (data) => api.characters.create(sid, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scenario', sid] });
      message.success("Qahramon muvaffaqiyatli qo'shildi");
      navigate(`/admin/scenarios/${sid}?tab=characters`);
    },
    onError: (err) => message.error(err.data?.error || "Qahramon qo'shilmadi"),
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await api.upload.character(file);
      setImageUrl(url);
      setImagePreview(URL.createObjectURL(file));
    } catch {
      message.error("Rasm yuklanmadi");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (values) => {
    if (!imageUrl) return message.warning("Iltimos rasm yuklang");
    createMutation.mutate({ ...values, imageUrl, isCulprit, spriteStyle: 'detective', role: values.role || '', backstory: values.backstory || '' });
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg,#eff6ff,#fff,#eef2ff)' }}>
      <header style={{ background: '#fff', borderBottom: '1px solid #dbeafe', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <Link to={`/admin/scenarios/${sid}?tab=characters`}><Button icon={<ArrowLeft size={14} />} type="text" /></Link>
        <div>
          <h1 style={{ fontWeight: 700, fontSize: 18, margin: 0 }}>Rasm orqali qahramon qo'shish</h1>
          <p style={{ color: '#3b82f6', margin: 0, fontSize: 12 }}>Qahramon suratini yuklang va ma'lumotlarini kiriting</p>
        </div>
      </header>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #dbeafe', padding: 28, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <div style={{ marginBottom: 28, textAlign: 'center' }}>
            <input type="file" accept="image/png,image/jpeg,image/webp" id="char-img" style={{ display: 'none' }} onChange={handleImageUpload} />
            <label htmlFor="char-img" style={{ cursor: 'pointer', display: 'block' }}>
              <div style={{ width: '100%', maxWidth: 300, height: 260, margin: '0 auto', border: '2px dashed #93c5fd', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f0f7ff', transition: 'background 0.2s', position: 'relative', overflow: 'hidden' }}>
                {uploading ? (
                  <Spin />
                ) : imagePreview ? (
                  <img src={imagePreview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
                ) : (
                  <>
                    <UserCircle size={56} color="#93c5fd" style={{ marginBottom: 12 }} />
                    <Upload size={20} color="#93c5fd" />
                    <p style={{ color: '#93c5fd', marginTop: 8, fontSize: 13, fontWeight: 600 }}>Qahramon suratini shu yerga yuklang</p>
                    <p style={{ color: '#bfdbfe', fontSize: 11 }}>PNG, JPG, WEBP — max 8MB</p>
                  </>
                )}
              </div>
            </label>
            {imagePreview && (
              <p style={{ color: '#22c55e', fontSize: 12, marginTop: 8 }}>Rasm yuklandi. Boshqasini tanlash uchun bosing.</p>
            )}
            <p style={{ color: '#9ca3af', fontSize: 12, marginTop: 8 }}>
              Shaffof fonli (PNG) rasm eng yaxshi natija beradi — qahramon o'yin ekranida aniq ko'rinadi
            </p>
          </div>

          <Form form={form} layout="vertical" onFinish={handleSubmit} size="large">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Form.Item name="name" label="Ismi" rules={[{ required: true, message: "Ism kiriting" }]}>
                <Input placeholder="masalan: Kamoliddin Yusupov" />
              </Form.Item>
              <Form.Item name="role" label="Roli / Lavozimi">
                <Input placeholder="masalan: Kutubxonachi" />
              </Form.Item>
            </div>

            <Form.Item
              name="backstory"
              label={<span>Jinoyat paytida nima qildi? <span style={{ color: '#9ca3af', fontSize: 12 }}>(o'quvchilarga ko'rinadi)</span></span>}
            >
              <Input.TextArea rows={3} placeholder="masalan: Kutubxonada kitob o'qiyapman dedi..." />
            </Form.Item>

            <Form.Item>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fef2f2', borderRadius: 10, padding: '12px 16px', border: '1px solid #fecaca' }}>
                <Switch checked={isCulprit} onChange={setIsCulprit} />
                <span style={{ fontWeight: 600, color: isCulprit ? '#ef4444' : '#374151' }}>Bu qahramon jinoyatchi</span>
              </div>
            </Form.Item>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <Link to={`/admin/scenarios/${sid}?tab=characters`}><Button>Bekor qilish</Button></Link>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending} disabled={!imageUrl} style={{ background: '#2563eb' }}>
                Saqlash
              </Button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
