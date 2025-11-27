import { Zap, Brain, CheckCircle, Eye, Download, Briefcase, Code, Target, Users, TrendingUp } from 'lucide-react';

const iconMap = {
  zap: Zap,
  brain: Brain,
  'check-circle': CheckCircle,
  eye: Eye,
  download: Download,
  briefcase: Briefcase,
  code: Code,
  target: Target,
  users: Users,
  'trending-up': TrendingUp,
};

interface Benefit {
  title: string;
  description: string;
  icon: keyof typeof iconMap;
}

export function Benefits({ benefits }: { benefits: Benefit[] }) {
  return (
    <section className="py-20 px-4 bg-slate-50">
      <div className="container mx-auto max-w-6xl">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-slate-900">
          Why Choose ResumeCraft Pro
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => {
            const Icon = iconMap[benefit.icon] || Zap;
            return (
              <div key={index} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-slate-900 group-hover:text-blue-600 transition-colors">
                  {benefit.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}