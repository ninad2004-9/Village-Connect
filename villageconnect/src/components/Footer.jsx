import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-village-dark text-gray-400 py-10 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-display text-white font-semibold text-lg mb-3">
              VillageConnect
            </h3>
            <p className="text-sm leading-relaxed">
              Bridging the gap between rural communities and essential services
              across India.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-white text-sm mb-3">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Services</Link></li>
              <li><Link to="/forum" className="hover:text-white transition-colors">Community Forum</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white text-sm mb-3">Categories</h4>
            <ul className="space-y-2 text-sm">
              <li>Health & Medical</li>
              <li>Education</li>
              <li>Agriculture</li>
              <li>Government Schemes</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 pt-6 text-xs text-center">
          © {new Date().getFullYear()} VillageConnect — Built with ♥ for rural India
        </div>
      </div>
    </footer>
  )
}
