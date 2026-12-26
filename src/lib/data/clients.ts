/** Client directory (5.1). One client per project; clients have no login. */

export type ClientEntry = {
  projectId: string;
  name: string;
  phone: string;
  email: string;
  area: string;
  stagesApproved: number;
  lastUpdate: string;
  /** No update sent in over three weeks. */
  due: boolean;
};

export const clients: ClientEntry[] = [
  { projectId: "sharma-residence", name: "Mr. Anil Sharma", phone: "+91 98XXX XX112", email: "anil.sharma@email.example", area: "Wakad · Ward D", stagesApproved: 1, lastUpdate: "18 Dec · WhatsApp", due: false },
  { projectId: "hinjewadi-it-park", name: "Techspace Developers", phone: "+91 97XXX XX408", email: "projects@techspace.example", area: "Maan · PMRDA Zone 2", stagesApproved: 1, lastUpdate: "22 Dec · Email", due: false },
  { projectId: "saswad-complex", name: "Mr. Rajesh Jagtap", phone: "+91 99XXX XX351", email: "rjagtap@email.example", area: "Saswad Nagar Parishad", stagesApproved: 2, lastUpdate: "24 Dec · WhatsApp", due: false },
  { projectId: "patil-bungalow", name: "Mrs. Sunita Patil", phone: "+91 98XXX XX776", email: "sunita.patil@email.example", area: "Moshi · Ward C", stagesApproved: 0, lastUpdate: "02 Dec · WhatsApp", due: true },
  { projectId: "talegaon-row-houses", name: "Om Sai Builders", phone: "+91 90XXX XX219", email: "omsai.builders@email.example", area: "Talegaon Dabhade NP", stagesApproved: 0, lastUpdate: "28 Nov · Email", due: true },
  { projectId: "chakan-warehouse", name: "Shree Logistics", phone: "+91 95XXX XX640", email: "admin@shreelogistics.example", area: "Chakan · PMRDA Zone 4", stagesApproved: 3, lastUpdate: "02 Dec · PDF report", due: false },
];
