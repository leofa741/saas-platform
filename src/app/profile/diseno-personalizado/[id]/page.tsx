'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'react-toastify';
import { 
  FaArrowLeft, FaPaperPlane, FaCheckCircle, FaTimesCircle, 
  FaImage, FaClipboardList, FaInfoCircle, FaComments, FaBox 
} from 'react-icons/fa';

const ESTADOS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; description: string }> = {
  pendiente: { label: 'Pendiente', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', description: 'Recibimos tu solicitud y la revisaremos pronto.' },
  en_revision: { label: 'En revisión', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', description: 'Estamos analizando los detalles de tu pedido.' },
  consulta: { label: 'Te consultamos', color: 'text-violet-700', bg: 'bg-violet-50', border: 'border-violet-200', description: 'Necesitamos más información. ¡Revisa el chat!' },
  vista_previa_enviada: { label: 'Vista previa lista', color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200', description: 'Revisa la propuesta y aprueba o solicita cambios.' },
  aprobado: { label: 'Aprobado', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', description: '¡Perfecto! Tu pedido fue aprobado y está en proceso.' },
  en_produccion: { label: 'En proceso', color: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-cyan-200', description: 'Ya estamos trabajando en la realización de tu pedido.' },
  completado: { label: 'Completado', color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', description: '¡Tu pedido está listo!' },
  rechazado: { label: 'No se pudo realizar', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', description: 'Lamentablemente no pudimos realizar el pedido.' }
};

export default function DetalleDisenoPage() {
  const router = useRouter();
  const params = useParams();
  const { data: session, status } = useSession();
  const disenoId = params?.id as string;

  const [diseno, setDiseno] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === 'loading') return;
    if (status === 'unauthenticated') router.push('/login');
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated' && disenoId) fetchDiseno();
  }, [disenoId, status]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [diseno?.mensajes]);

  const fetchDiseno = async () => {
    try {
      const res = await fetch(`/api/gestion/diseno-personalizado/${disenoId}`);
      if (res.status === 401) { router.push('/login'); return; }
      
      const data = await res.json();
      if (data.success) {
        setDiseno(data.diseno);
      } else {
        toast.error('No se pudo cargar el detalle de la solicitud');
        router.push('/profile/diseno-personalizado');
      }
    } catch (error) {
      console.error('Error cargando solicitud:', error);
      toast.error('Error cargando la solicitud');
    } finally {
      setLoading(false);
    }
  };

  const enviarMensaje = async () => {
    if (!nuevoMensaje.trim()) return;
    setEnviando(true);
    try {
      const res = await fetch(`/api/gestion/diseno-personalizado/${disenoId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensaje: nuevoMensaje })
      });
      if (res.ok) {
        setNuevoMensaje('');
        fetchDiseno();
      } else {
        toast.error('Error enviando mensaje');
      }
    } catch (error) {
      toast.error('Error enviando mensaje');
    } finally {
      setEnviando(false);
    }
  };

  const responderVistaPrevia = async (accion: 'aprobar' | 'rechazar') => {
    try {
      const res = await fetch(`/api/gestion/diseno-personalizado/${disenoId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion,
          mensaje: accion === 'aprobar' ? '¡Me encanta! Apruebo la propuesta.' : 'Me gustaría solicitar algunos cambios.'
        })
      });
      if (res.ok) {
        toast.success(accion === 'aprobar' ? '✅ ¡Aprobado!' : '📝 Cambios solicitados');
        fetchDiseno();
      } else {
        toast.error('Error al procesar la respuesta');
      }
    } catch (error) {
      toast.error('Error');
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-50 via-violet-50/30 to-purple-50/20">
        <div className="flex flex-col items-center gap-4">
          <FaClipboardList className="animate-pulse w-10 h-10 text-violet-500" />
          <span className="text-stone-500 font-medium">Cargando detalles de tu solicitud...</span>
        </div>
      </div>
    );
  }

  if (!diseno) return null;

  const estadoConfig = ESTADOS_CONFIG[diseno.estado] || ESTADOS_CONFIG.pendiente;
  const puedeResponder = diseno.estado === 'vista_previa_enviada' || diseno.estado === 'consulta';

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-stone-50 via-violet-50/30 to-purple-50/20 p-4 sm:p-8 pb-24 overflow-x-hidden">
      <div className="max-w-5xl mx-auto mt-50 sm:mt-54 space-y-6">
        
        {/* Header Universal */}
        <div>
          <button onClick={() => router.push('/profile/diseno-personalizado')} className="inline-flex items-center gap-1.5 text-violet-600 hover:text-violet-800 transition-colors mb-2 text-sm font-medium">
            <FaArrowLeft /> Volver a mis solicitudes
          </button>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-medium text-stone-800 flex items-center gap-2">
                <FaBox className="text-violet-500 w-6 h-6" /> {diseno.titulo}
              </h1>
              <p className="text-stone-500 text-sm mt-1">Solicitado el {new Date(diseno.createdAt).toLocaleDateString('es-AR')}</p>
            </div>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase border ${estadoConfig.bg} ${estadoConfig.color} ${estadoConfig.border}`}>
              {estadoConfig.label}
            </div>
          </div>
          <p className="text-stone-600 text-sm mt-2 italic">{estadoConfig.description}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Columna izquierda: Detalles y Chat */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Info del pedido (Etiquetas universales) */}
            <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 border border-violet-100 shadow-sm">
              <h2 className="font-serif font-medium text-stone-800 text-lg mb-4 flex items-center gap-2">
                <FaInfoCircle className="text-violet-400" /> Detalles de la solicitud
              </h2>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-stone-500">Tipo de producto/servicio:</span> 
                  <span className="font-medium text-stone-800 capitalize ml-2">{diseno.tipoProducto?.replace('_', ' ')}</span>
                </div>
                <div>
                  <span className="text-stone-500">Descripción:</span> 
                  <p className="text-stone-800 mt-1 whitespace-pre-wrap">{diseno.descripcion}</p>
                </div>
                {diseno.colores && (
                  <div>
                    <span className="text-stone-500">Especificaciones:</span> 
                    <span className="font-medium text-stone-800 ml-2">{diseno.colores}</span>
                  </div>
                )}
                {diseno.textoDeseado && (
                  <div>
                    <span className="text-stone-500">Personalización:</span> 
                    <span className="font-medium text-stone-800 italic ml-2">"{diseno.textoDeseado}"</span>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <span className="text-stone-500">Cantidad:</span> 
                    <span className="font-medium text-stone-800 ml-2">{diseno.cantidad}</span>
                  </div>
                  {diseno.presupuestoEstimado && (
                    <div>
                      <span className="text-stone-500">Presupuesto ref.:</span> 
                      <span className="font-medium text-stone-800 ml-2">${diseno.presupuestoEstimado.toLocaleString('es-AR')}</span>
                    </div>
                  )}
                </div>
              </div>

              {diseno.imagenesReferencia?.length > 0 && (
                <div className="mt-5">
                  <p className="text-stone-500 text-sm mb-2">Imágenes de referencia:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {diseno.imagenesReferencia.map((url: string, i: number) => (
                      <img key={i} src={url} alt={`Ref ${i + 1}`} className="w-full h-32 object-cover rounded-xl border border-violet-200 hover:scale-105 transition-transform" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Chat Universal */}
            <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 border border-violet-100 shadow-sm flex flex-col h-[600px]">
              <h2 className="font-serif font-medium text-stone-800 text-lg mb-4 flex items-center gap-2">
                <FaComments className="text-violet-400" /> Historial de mensajes
              </h2>
              
              <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                {diseno.mensajes?.map((msg: any, i: number) => (
                  <div key={i} className={`flex ${msg.autor === 'cliente' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                      msg.autor === 'cliente'
                        ? 'bg-gradient-to-r from-violet-600 to-purple-700 text-white rounded-br-none'
                        : 'bg-stone-100 text-stone-800 border border-violet-100 rounded-bl-none'
                    }`}>
                      <p className="text-[10px] font-bold uppercase opacity-70 mb-1">
                        {msg.autor === 'cliente' ? 'Tú' : msg.nombreAutor}
                      </p>
                      <p className="text-sm whitespace-pre-wrap">{msg.contenido}</p>
                      {msg.imagen && (
                        <img src={msg.imagen} alt="Adjunto" className="mt-2 rounded-lg max-w-full border border-white/20" />
                      )}
                      <p className={`text-[10px] mt-1.5 text-right ${msg.autor === 'cliente' ? 'text-white/70' : 'text-stone-400'}`}>
                        {new Date(msg.createdAt).toLocaleString('es-AR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Botones de aprobación si hay vista previa */}
              {puedeResponder && (
                <div className="mt-4 p-4 bg-violet-50 rounded-xl border border-violet-200">
                  <p className="text-sm font-bold text-violet-800 mb-3 flex items-center gap-2">
                    <FaImage className="text-violet-500" /> Hay una propuesta o vista previa esperándote
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => responderVistaPrevia('aprobar')}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition-colors shadow-sm"
                    >
                      <FaCheckCircle /> Aprobar
                    </button>
                    <button
                      onClick={() => responderVistaPrevia('rechazar')}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white border border-amber-300 text-amber-700 font-bold text-sm hover:bg-amber-50 transition-colors shadow-sm"
                    >
                      <FaTimesCircle /> Solicitar cambios
                    </button>
                  </div>
                </div>
              )}

              {/* Input de mensaje */}
              {diseno.estado !== 'completado' && diseno.estado !== 'rechazado' && (
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={nuevoMensaje}
                    onChange={e => setNuevoMensaje(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && enviarMensaje()}
                    placeholder="Escribe un mensaje..."
                    className="flex-1 px-4 py-3 rounded-xl bg-violet-50/50 border border-violet-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400 transition-all"
                  />
                  <button
                    onClick={enviarMensaje}
                    disabled={enviando || !nuevoMensaje.trim()}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-violet-200/50 transition-all flex items-center justify-center"
                  >
                    {enviando ? (
                      <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                    ) : (
                      <FaPaperPlane />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Columna derecha: Resumen */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white/90 backdrop-blur-2xl rounded-[2rem] p-6 border border-violet-100 shadow-lg">
              <h3 className="font-serif font-medium text-stone-800 text-lg mb-4">Resumen</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center p-3 bg-violet-50/50 rounded-xl">
                  <span className="text-stone-500">Estado actual:</span>
                  <span className={`font-bold ${estadoConfig.color} bg-white px-2 py-1 rounded-lg border ${estadoConfig.border}`}>
                    {estadoConfig.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Mensajes:</span>
                  <span className="font-bold text-stone-800">{diseno.mensajes?.length || 0}</span>
                </div>
                {diseno.precioFinal && (
                  <div className="pt-4 border-t border-violet-100">
                    <div className="flex justify-between items-center">
                      <span className="text-stone-500 font-medium">Precio final:</span>
                      <span className="font-serif font-bold text-violet-700 text-xl">${diseno.precioFinal.toLocaleString('es-AR')}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}