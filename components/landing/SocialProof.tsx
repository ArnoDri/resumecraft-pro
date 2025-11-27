import { Star, TrendingUp, Users } from 'lucide-react';

interface SocialProofProps {
  stats: { value: string; label: string }[];
  testimonial?: {
    quote: string;
    author: string;
    role: string;
  };
}

export function SocialProof({ stats, testimonial }: SocialProofProps) {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-blue-600 mb-2">
                {stat.value}
              </div>
              <div className="text-slate-600 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial */}
        {testimonial && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 max-w-4xl mx-auto border border-blue-200">
            <div className="flex items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-yellow-500 fill-current" />
              ))}
            </div>
            <p className="text-xl text-slate-700 mb-6 italic leading-relaxed">
              "{testimonial.quote}"
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                {testimonial.author.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-slate-900">{testimonial.author}</div>
                <div className="text-slate-600">{testimonial.role}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}