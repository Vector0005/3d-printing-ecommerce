import React from 'react';
import { Users, Target, Award, Zap, Heart, Globe, CheckCircle, Star } from 'lucide-react';
import { Card, Badge } from '../components/ui';

const About: React.FC = () => {
  const teamMembers = [
    {
      name: 'Sarah Johnson',
      role: 'Founder & CEO',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face',
      bio: '10+ years in 3D printing and manufacturing. Passionate about making 3D printing accessible to everyone.'
    },
    {
      name: 'Michael Chen',
      role: 'Head of Engineering',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
      bio: 'Expert in additive manufacturing with a background in aerospace engineering.'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Design Director',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
      bio: 'Creative designer specializing in product development and user experience.'
    },
    {
      name: 'David Kim',
      role: 'Quality Assurance',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
      bio: 'Ensures every print meets our high standards for quality and precision.'
    }
  ];

  const values = [
    {
      icon: <Target className="w-8 h-8 text-blue-600" />,
      title: 'Precision',
      description: 'Every print is crafted with meticulous attention to detail and accuracy.'
    },
    {
      icon: <Zap className="w-8 h-8 text-yellow-600" />,
      title: 'Innovation',
      description: 'We stay at the forefront of 3D printing technology and techniques.'
    },
    {
      icon: <Heart className="w-8 h-8 text-red-600" />,
      title: 'Customer Focus',
      description: 'Your satisfaction and success are at the heart of everything we do.'
    },
    {
      icon: <Globe className="w-8 h-8 text-green-600" />,
      title: 'Sustainability',
      description: 'Committed to eco-friendly materials and sustainable practices.'
    }
  ];

  const achievements = [
    { number: '10,000+', label: 'Projects Completed' },
    { number: '500+', label: 'Happy Customers' },
    { number: '50+', label: 'Materials Available' },
    { number: '99.9%', label: 'Quality Rate' }
  ];

  const certifications = [
    'ISO 9001:2015 Quality Management',
    'FDA Approved Materials',
    'CE Marking Compliance',
    'RoHS Compliant'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-700 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">
            About Print3D Pro
          </h1>
          <p className="text-xl max-w-3xl mx-auto leading-relaxed">
            We're passionate about bringing your ideas to life through cutting-edge 3D printing technology. 
            Since 2018, we've been helping creators, businesses, and innovators turn their visions into reality.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Mission & Vision */}
        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-8 h-8 text-blue-600" />
              <h2 className="text-3xl font-bold text-gray-900">Our Mission</h2>
            </div>
            <p className="text-lg text-gray-700 leading-relaxed">
              To democratize 3D printing by making high-quality, professional-grade printing 
              accessible to everyone. We believe that great ideas shouldn't be limited by 
              manufacturing constraints, and we're here to bridge that gap with our expertise 
              and state-of-the-art technology.
            </p>
          </Card>

          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <Award className="w-8 h-8 text-purple-600" />
              <h2 className="text-3xl font-bold text-gray-900">Our Vision</h2>
            </div>
            <p className="text-lg text-gray-700 leading-relaxed">
              To be the world's most trusted 3D printing partner, known for exceptional 
              quality, innovation, and customer service. We envision a future where 3D 
              printing is as common as traditional printing, enabling rapid prototyping 
              and custom manufacturing for all.
            </p>
          </Card>
        </div>

        {/* Values */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These core principles guide everything we do and shape our commitment to excellence.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                <div className="flex justify-center mb-4">
                  {value.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Achievements</h2>
            <p className="text-xl text-gray-600">
              Numbers that reflect our commitment to excellence and customer satisfaction.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {achievements.map((achievement, index) => (
              <Card key={index} className="p-8 text-center">
                <div className="text-4xl font-bold text-green-600 mb-2">
                  {achievement.number}
                </div>
                <div className="text-lg text-gray-700">
                  {achievement.label}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Team */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our diverse team of experts brings together decades of experience in 3D printing, 
              engineering, and design to deliver exceptional results.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                <div className="relative mb-6">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-24 h-24 rounded-full mx-auto object-cover"
                  />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-1">{member.name}</h3>
                <Badge variant="secondary" className="mb-4">{member.role}</Badge>
                <p className="text-sm text-gray-600">{member.bio}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Technology & Quality */}
        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          <Card className="p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Technology</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Industrial-Grade Printers</h3>
                  <p className="text-gray-600">State-of-the-art FDM, SLA, and SLS printers for precision manufacturing.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Advanced Materials</h3>
                  <p className="text-gray-600">Wide selection of engineering-grade plastics, resins, and specialty materials.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Quality Control</h3>
                  <p className="text-gray-600">Rigorous testing and inspection processes ensure consistent quality.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Post-Processing</h3>
                  <p className="text-gray-600">Professional finishing services including sanding, painting, and assembly.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Certifications</h2>
            <div className="space-y-4 mb-6">
              {certifications.map((cert, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <span className="text-gray-700">{cert}</span>
                </div>
              ))}
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">Quality Guarantee</h3>
              <p className="text-blue-800 text-sm">
                We stand behind every print with our 100% satisfaction guarantee. 
                If you're not completely satisfied, we'll make it right.
              </p>
            </div>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="p-12 text-center bg-gradient-to-r from-green-600 to-emerald-700 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Project?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied customers who trust us with their 3D printing needs. 
            Let's bring your ideas to life together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/upload"
              className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Upload Your Design
            </a>
            <a
              href="/contact"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-green-600 transition-colors"
            >
              Contact Us
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default About;