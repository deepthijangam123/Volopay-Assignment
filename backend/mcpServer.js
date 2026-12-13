
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { z } = require("zod");
const Appointment = require("./models/Appointment");

function createMcpServer() {
  const server = new McpServer({
    name: "appoint-ease",
    version: "1.0.0",
  });

  // Tool 1: Create appointment
  server.registerTool(
    "create_appointment",
    {
      description: "Create a new appointment in AppointEase.",
      inputSchema: {
        patientName: z.string(),
        doctorName: z.string(),
        appointmentDate: z.string(),
        appointmentTime: z.string(),
        reason: z.string().optional(),
      },
    },
    async (data) => {
      const appointment = await Appointment.create(data);

      return {
        content: [{
          type: "text",
          text: JSON.stringify(appointment, null, 2),
        }],
      };
    }
  );

  // Tool 2: List appointments
  server.registerTool(
    "list_appointments",
    {
      description: "Get all appointments stored in AppointEase.",
      inputSchema: {},
    },
    async () => {
      const appointments = await Appointment.find().sort({ createdAt: -1 });

      return {
        content: [{
          type: "text",
          text: JSON.stringify(appointments, null, 2),
        }],
      };
    }
  );

  // Tool 3: Update appointment
  server.registerTool(
    "update_appointment",
    {
      description: "Update an existing appointment using its ID.",
      inputSchema: {
        id: z.string(),
        patientName: z.string().optional(),
        doctorName: z.string().optional(),
        appointmentDate: z.string().optional(),
        appointmentTime: z.string().optional(),
        reason: z.string().optional(),
        status: z.enum(["Pending", "Confirmed", "Cancelled"]).optional(),
      },
    },
    async ({ id, ...updates }) => {
      const appointment = await Appointment.findByIdAndUpdate(
        id,
        updates,
        { new: true, runValidators: true }
      );

      if (!appointment) {
        return {
          content: [{ type: "text", text: "Appointment not found." }],
          isError: true,
        };
      }

      return {
        content: [{
          type: "text",
          text: JSON.stringify(appointment, null, 2),
        }],
      };
    }
  );

  // Tool 4: Delete appointment
  server.registerTool(
    "delete_appointment",
    {
      description: "Delete an appointment using its ID.",
      inputSchema: {
        id: z.string(),
      },
    },
    async ({ id }) => {
      const appointment = await Appointment.findByIdAndDelete(id);

      if (!appointment) {
        return {
          content: [{ type: "text", text: "Appointment not found." }],
          isError: true,
        };
      }

      return {
        content: [{
          type: "text",
          text: "Appointment deleted successfully.",
        }],
      };
    }
  );

  return server;
}

module.exports = { createMcpServer };
