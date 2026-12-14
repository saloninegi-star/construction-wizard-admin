export const stats = [
  { label: 'Learners', value: '1,284', note: '+46 this month' },
  { label: 'Creators / mentors', value: '38', note: '5 awaiting approval' },
  { label: 'Published content', value: '112', note: '9 drafts to review' },
  { label: 'Revenue (month)', value: '₹4.2L', note: '182 bookings' },
];

export const categories = [
  { id: 'C-1', name: 'Project & Cost Management', desc: 'Estimating, contracts, procurement & scheduling', items: 34, status: 'Active' },
  { id: 'C-2', name: 'Design Development Training', desc: 'Architectural blueprints & schematic design', items: 21, status: 'Active' },
  { id: 'C-3', name: 'Software Training', desc: 'BIM modeling, Navisworks & CAD tools', items: 27, status: 'Active' },
  { id: 'C-4', name: 'Specialization Training', desc: 'Heavy structural, MEP & site safety', items: 19, status: 'Active' },
  { id: 'C-5', name: 'Language & Personality Development', desc: 'Site communication & team skills', items: 11, status: 'Inactive' },
];

export const courses = [
  { id: 'CR-101', title: 'High-Rise Structural Concrete & Modern Site Safety Management', creator: 'David Sterling, PE', category: 'Specialization Training', modules: 14, enrolled: 212, status: 'Published' },
  { id: 'CR-102', title: 'BIM Modeling with Navisworks', creator: 'Neha Bhatt', category: 'Software Training', modules: 9, enrolled: 148, status: 'Published' },
  { id: 'CR-103', title: 'Quantity Estimation for Residential Projects', creator: 'Ravi Kumar', category: 'Project & Cost Management', modules: 12, enrolled: 0, status: 'In review' },
  { id: 'CR-104', title: 'Reading Architectural Blueprints', creator: 'Anita Rawat', category: 'Design Development Training', modules: 6, enrolled: 0, status: 'Draft' },
];

export const webinars = [
  { id: 'W-201', title: 'Rebar Clearances: Common Site Mistakes', host: 'David Sterling, PE', date: '18 Dec 2026, 6:00 PM', registered: 86, status: 'Upcoming' },
  { id: 'W-202', title: 'OSHA Fall-Arrest Essentials', host: 'Meena Joshi', date: '12 Dec 2026, 4:00 PM', registered: 120, status: 'Live' },
  { id: 'W-203', title: 'Batch Plant Ticket Protocols', host: 'Ravi Kumar', date: '02 Dec 2026, 5:00 PM', registered: 64, status: 'Completed' },
  { id: 'W-204', title: 'Intro to MEP Coordination', host: 'Anita Rawat', date: 'Not scheduled', registered: 0, status: 'Draft' },
];

export const classes = [
  { id: 'PC-301', title: 'Site Safety Workshop', trainer: 'Sandeep Negi', venue: 'Dehradun', date: '20 Dec 2026', seats: '18 / 30', status: 'Upcoming' },
  { id: 'PC-302', title: 'Survey Tools Hands-on', trainer: 'Vikas Panwar', venue: 'Haridwar', date: '05 Dec 2026', seats: '25 / 25', status: 'Completed' },
  { id: 'PC-303', title: 'Formwork & Shuttering Basics', trainer: 'Pooja Thapa', venue: 'Roorkee', date: 'Not scheduled', seats: '0 / 20', status: 'Draft' },
];

export const products = [
  { id: 'EP-401', title: 'Site Safety Gear Kit', type: 'Physical kit', creator: 'Constr. Wizards', price: '₹2,499', stock: 64, status: 'Published' },
  { id: 'EP-402', title: 'BIM Specs & Code Guide (PDF)', type: 'Digital asset', creator: 'Neha Bhatt', price: '₹499', stock: '—', status: 'Published' },
  { id: 'EP-403', title: 'Survey Toolkit', type: 'Physical kit', creator: 'Vikas Panwar', price: '₹3,999', stock: 12, status: 'In review' },
  { id: 'EP-404', title: 'CAD Templates Pack', type: 'Digital asset', creator: 'Anita Rawat', price: '₹799', stock: '—', status: 'Draft' },
];

export const users = [
  { id: 'U-01', name: 'Anil Sharma', email: 'anil@example.com', role: 'Learner', joined: '02 Nov 2026', status: 'Active' },
  { id: 'U-02', name: 'David Sterling', email: 'david@example.com', role: 'Creator', joined: '14 Sep 2026', status: 'Active' },
  { id: 'U-03', name: 'Neha Bhatt', email: 'neha@example.com', role: 'Creator', joined: '20 Oct 2026', status: 'Active' },
  { id: 'U-04', name: 'Pooja Thapa', email: 'pooja@example.com', role: 'Creator', joined: '01 Dec 2026', status: 'Pending' },
  { id: 'U-05', name: 'Rakesh Bisht', email: 'rakesh@example.com', role: 'Learner', joined: '28 Nov 2026', status: 'Inactive' },
];

export const payments = [
  { id: 'TX-9001', user: 'Anil Sharma', item: 'High-Rise Structural Concrete…', type: 'Course', amount: '₹3,999', date: '10 Dec 2026', status: 'Paid' },
  { id: 'TX-9002', user: 'Rakesh Bisht', item: 'Site Safety Workshop', type: 'Physical class', amount: '₹1,500', date: '09 Dec 2026', status: 'Paid' },
  { id: 'TX-9003', user: 'Meena Rawat', item: 'OSHA Fall-Arrest Essentials', type: 'Webinar', amount: '₹299', date: '08 Dec 2026', status: 'Pending' },
  { id: 'TX-9004', user: 'Sandeep Negi', item: 'BIM Specs & Code Guide (PDF)', type: 'Product', amount: '₹499', date: '07 Dec 2026', status: 'Failed' },
  { id: 'TX-9005', user: 'Kavita Joshi', item: 'BIM Modeling with Navisworks', type: 'Course', amount: '₹2,999', date: '05 Dec 2026', status: 'Refunded' },
];
