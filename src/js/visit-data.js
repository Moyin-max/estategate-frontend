// Sample visit data for the Visit history and Visit details pages.
// Later this can be replaced with data from the backend.
// Timelines for Tunde K., Bola E. and Chidi are sample text; only Ada O. comes from the design.

const VISITS = [
  {
    id: 1, name: "Tunde K.", house: "House 3", type: "Walk-in",
    inTime: "6:02 pm", outTime: "None", status: "refused",
    code: "No code", timeInside: "None", loggedBy: "Gate guard",
    timeline: [
      { time: "6:02 pm", text: "Asked to come in, found on the blocked list", kind: "red" },
      { time: "6:02 pm", text: "Refused at the gate", kind: "red" }
    ]
  },
  {
    id: 2, name: "Bola E.", house: "House 9", type: "Walk-in",
    inTime: "5:20 pm", outTime: "Still inside", status: "inside",
    code: "No code", timeInside: "Still inside", loggedBy: "Gate guard",
    timeline: [
      { time: "5:18 pm", text: "Walk-in request sent to House 9", kind: "purple" },
      { time: "5:20 pm", text: "Approved, entry logged", kind: "green" }
    ]
  },
  {
    id: 3, name: "Chidi", house: "House 7", type: "Delivery",
    inTime: "4:12 pm", outTime: "4:20 pm", status: "left",
    code: "No code", timeInside: "8 min", loggedBy: "Gate guard",
    timeline: [
      { time: "4:12 pm", text: "Delivery arrived, entry logged", kind: "green" },
      { time: "4:20 pm", text: "Visitor left, exit logged", kind: "gray" }
    ]
  },
  {
    id: 4, name: "Ada O.", house: "House 12", type: "Guest pass",
    inTime: "3:40 pm", outTime: "5:10 pm", status: "left",
    code: "482 913, used once", timeInside: "1 h 30 min", loggedBy: "Gate guard",
    timeline: [
      { time: "2:05 pm", text: "Pass created by House 12", kind: "purple" },
      { time: "3:40 pm", text: "Code checked, entry logged", kind: "green" },
      { time: "5:10 pm", text: "Visitor left, exit logged", kind: "gray" }
    ]
  }
];

const STATUS_LABEL = { refused: "Refused", inside: "Inside", left: "Left" };
const STATUS_BADGE = { refused: "badge-red", inside: "badge-green", left: "badge-purple" };

// Downloads a list of rows as a CSV file (opens in Excel)
function downloadCsv(filename, rows) {
  const csv = rows
    .map(row => row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
