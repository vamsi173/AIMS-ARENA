import React from 'react';
import { MapPinIcon, EnvelopeIcon, PhoneIcon, FacebookIcon, InstagramIcon, TwitterIcon, LinkedInIcon } from './IconComponents';

const Footer: React.FC = () => {
  const socialLinks = [
    { name: 'Facebook', icon: <FacebookIcon className="w-6 h-6" />, href: '#' },
    { name: 'Instagram', icon: <InstagramIcon className="w-6 h-6" />, href: '#' },
    { name: 'Twitter', icon: <TwitterIcon className="w-6 h-6" />, href: '#' },
    { name: 'LinkedIn', icon: <LinkedInIcon className="w-6 h-6" />, href: '#' },
  ];

  return (
    <footer className="bg-blue-950/90 shadow-inner border-t border-blue-800 text-blue-300">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Section 1: App Info / Branding */}
          <div className="flex flex-col items-start">
            <div className="flex items-center space-x-3 mb-4">
               <img 
                  src="https://tse4.mm.bing.net/th/id/OIP.lIYguCzvcJrhsA5UiqqmwAHaCm?pid=Api&P=0&h=180" 
                  alt="AIMS Logo"
                  className="h-10 w-auto"
                />
              <span className="text-white font-bold text-lg">AIMS Arena</span>
            </div>
            <p className="text-sm leading-relaxed">'Smart & Simple Sports Room Booking for Every Student’.</p>
            <p className="text-sm mt-2 font-semibold text-white">AIMS Institutes, Bangalore.</p>
          </div>

          {/* Section 2: Contact Details */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start space-x-3">
                <MapPinIcon className="w-5 h-5 mt-1 text-cyan-400 flex-shrink-0" />
                <span>1st Cross, 1st Stage, Peenya, Bengaluru 560058, Karnataka, INDIA.</span>
              </li>
              <li className="flex items-start space-x-3">
                <EnvelopeIcon className="w-5 h-5 mt-1 text-cyan-400 flex-shrink-0" />
                <a href="mailto:sportsbooking@aims.edu" className="hover:text-cyan-400 transition-colors">sportsbooking@aims.edu</a>
              </li>
              <li className="flex items-start space-x-3">
                <PhoneIcon className="w-5 h-5 mt-1 text-cyan-400 flex-shrink-0" />
                <a href="tel:+919876543210" className="hover:text-cyan-400 transition-colors">+91 9876543210</a>
              </li>
            </ul>
          </div>

          {/* Section 3: Quick Links */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Booking Dashboard</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Available Sports</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">My Bookings</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Events & Activities</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Help / FAQ</a></li>
            </ul>
          </div>

          {/* Section 4: Stay Connected / Newsletter */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Stay Connected</h3>
            <p className="text-sm mb-3">Subscribe to our newsletter for the latest updates and events.</p>
            <form className="flex space-x-2">
              <input 
                type="email" 
                placeholder="Your email" 
                className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 transition" 
                aria-label="Email for newsletter"
              />
              <button 
                type="submit"
                className="bg-gradient-to-r from-green-500 to-cyan-500 text-white font-bold px-4 py-2 rounded-md hover:from-green-600 hover:to-cyan-600 transition-all transform hover:scale-105"
              >
                Subscribe
              </button>
            </form>
            <div className="flex space-x-4 mt-6">
              {socialLinks.map(social => (
                <a 
                  key={social.name} 
                  href={social.href} 
                  aria-label={`Follow us on ${social.name}`}
                  className="text-blue-300 hover:text-white hover:scale-110 transform transition-all"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-blue-800/50 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} AIMS Institutes. All Rights Reserved. Developed by AIMS-MCA Students (VAMSI & SRIVANI)</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;