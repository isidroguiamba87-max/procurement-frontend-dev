import { useRole, type UserRole } from '../context/RoleContext';

const ROLE_CONFIG = [
  {
    role: 'DEPARTAMENTO' as UserRole,
    label: 'Departamento',
    description: 'Crie e submeta requisições de compra',
    iconClass: 'bi-person-fill',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    chevronColor: 'text-purple-400',
    cardBorder: 'border-purple-100 hover:border-purple-300',
  },
  {
    role: 'PROCUREMENT_MANAGER' as UserRole,
    label: 'Gerente de Compras',
    description: 'Gere cotações, selecione fornecedores e aprove o nível de compra',
    iconClass: 'bi-cart3',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-500',
    chevronColor: 'text-blue-400',
    cardBorder: 'border-blue-100 hover:border-blue-300',
  },
  {
    role: 'ADMIN' as UserRole,
    label: 'Administrador',
    description: 'Aprove ordens a nível de orçamento e gestão',
    iconClass: 'bi-shield-fill-check',
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    chevronColor: 'text-indigo-400',
    cardBorder: 'border-indigo-100 hover:border-indigo-300',
  },
  {
    role: 'CONTABILIDADE' as UserRole,
    label: 'Contabilidade',
    description: 'Aprove pagamentos e gestão financeira',
    iconClass: 'bi-wallet2',
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    chevronColor: 'text-green-400',
    cardBorder: 'border-green-100 hover:border-green-300',
  },
  {
    role: 'ARMAZEM' as UserRole,
    label: 'Armazém',
    description: 'Recebe mercadorias e gera estoque',
    iconClass: 'bi-building-fill',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    chevronColor: 'text-orange-400',
    cardBorder: 'border-orange-100 hover:border-orange-300',
  },
];

export function RoleSelectPage() {
  const { setRole } = useRole();

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #312e81 40%, #4c1d95 70%, #6d28d9 100%)',
      }}
    >
      {/* Background decoration blobs */}
      <div className="absolute top-6 right-10 w-24 h-24 rounded-full opacity-25 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #a78bfa, transparent)' }} />
      <div className="absolute bottom-10 left-6 w-36 h-36 rounded-full opacity-15 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #818cf8, transparent)' }} />

      {/* Cart decoration — left */}
      <div className="absolute left-4 bottom-4 opacity-10 pointer-events-none hidden lg:block">
        <i className="bi bi-cart4 text-white" style={{ fontSize: '9rem' }}></i>
      </div>

      {/* Boxes decoration — right */}
      <div className="absolute right-6 bottom-4 opacity-10 pointer-events-none hidden lg:block">
        <i className="bi bi-boxes text-white" style={{ fontSize: '9rem' }}></i>
      </div>

      {/* Main card */}
      <div className="relative z-10 w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center shadow-lg">
              <i className="bi bi-grid-fill text-white text-3xl"></i>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Compras e Armazém</h1>
          <p className="mt-2 text-blue-200 text-sm">Selecione seu perfil de acesso para continuar</p>
        </div>

        {/* Role cards */}
        <div className="space-y-3">
          {ROLE_CONFIG.map((config) => (
            <button
              key={config.role}
              onClick={() => setRole(config.role)}
              className={`w-full flex items-center gap-4 rounded-2xl border-2 bg-white px-5 py-4 text-left shadow-md transition-all hover:shadow-xl hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-white/50 ${config.cardBorder}`}
            >
              {/* Icon */}
              <div className={`w-11 h-11 rounded-xl ${config.iconBg} flex items-center justify-center flex-shrink-0`}>
                <i className={`bi ${config.iconClass} text-xl ${config.iconColor}`}></i>
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 text-sm">{config.label}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{config.description}</p>
              </div>

              {/* Chevron */}
              <i className={`bi bi-chevron-right text-sm flex-shrink-0 ${config.chevronColor}`}></i>
            </button>
          ))}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-blue-300/70 flex items-center justify-center gap-1.5">
          <i className="bi bi-lock-fill text-xs"></i>
          Ambiente de desenvolvimento — sem autenticação real
        </p>
      </div>
    </div>
  );
}
