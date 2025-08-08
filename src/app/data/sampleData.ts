import { ChatRoom } from '@/app/types/chat';

const sampleChatData: ChatRoom[] = [
    {
      room: {
        id: 12456,
        name: "Product Team",
        type: "group",
        image_url: "https://picsum.photos/id/237/200/300",
        created_at: "2024-01-15T10:30:00Z"
      },
      participants: [
        {
          id: "admin@mail.com",
          name: "Admin",
          email: "admin@mail.com",
          avatar_url: "https://picsum.photos/id/1/40/40",
          role: "admin"
        },
        {
          id: "agent@mail.com",
          name: "Agent Smith",
          email: "agent@mail.com",
          avatar_url: "https://picsum.photos/id/2/40/40",
          role: "agent"
        },
        {
          id: "customer@mail.com",
          name: "John Customer",
          email: "customer@mail.com",
          avatar_url: "https://picsum.photos/id/3/40/40",
          role: "member"
        }
      ],
      messages: [
        {
          id: 1001,
          sender_id: "admin@mail.com",
          message: "Welcome to the Product Team chat!",
          type: "text",
          created_at: "2024-01-15T10:31:00Z",
          attachments: []
        },
        {
          id: 1002,
          sender_id: "agent@mail.com",
          message: "Here's the latest product mockup",
          type: "image",
          created_at: "2024-01-15T10:32:00Z",
          attachments: [
            {
              id: 501,
              type: "image",
              url: "https://picsum.photos/id/4/800/600",
              thumbnail_url: "https://picsum.photos/id/4/200/150",
              filename: "product_mockup.png",
              size: 245760
            }
          ]
        },
        {
          id: 1003,
          sender_id: "customer@mail.com",
          message: "Thanks! Let me share a demo video",
          type: "video",
          created_at: "2024-01-15T10:35:00Z",
          attachments: [
            {
              id: 502,
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
              thumbnail_url: "https://picsum.photos/id/5/300/200",
              filename: "demo_video.mp4",
              size: 15728640
            }
          ]
        },
        {
          id: 1004,
          sender_id: "admin@mail.com",
          message: "Please review this document",
          type: "pdf",
          created_at: "2024-01-15T10:40:00Z",
          attachments: [
            {
              id: 503,
              type: "pdf",
              url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
              thumbnail_url: "https://via.placeholder.com/200x250/cccccc/333333?text=PDF",
              filename: "project_requirements.pdf",
              size: 1048576
            }
          ]
        }
      ]
    },
    {
      room: {
        id: 12457,
        name: "Customer Support",
        type: "single",
        image_url: "https://picsum.photos/id/6/200/300",
        created_at: "2024-01-15T09:00:00Z"
      },
      participants: [
        {
          id: "support@mail.com",
          name: "Support Agent",
          email: "support@mail.com",
          avatar_url: "https://picsum.photos/id/7/40/40",
          role: "agent"
        },
        {
          id: "user@mail.com",
          name: "Jane User",
          email: "user@mail.com",
          avatar_url: "https://picsum.photos/id/8/40/40",
          role: "member"
        }
      ],
      messages: [
        {
          id: 2001,
          sender_id: "user@mail.com",
          message: "Hi, I need help with my account",
          type: "text",
          created_at: "2024-01-15T09:01:00Z",
          attachments: []
        },
        {
          id: 2002,
          sender_id: "support@mail.com",
          message: "Hello! I'd be happy to help. Can you share a screenshot of the issue?",
          type: "text",
          created_at: "2024-01-15T09:02:00Z",
          attachments: []
        },
        {
          id: 2003,
          sender_id: "user@mail.com",
          message: "Sure, here's the error I'm seeing",
          type: "image",
          created_at: "2024-01-15T09:03:00Z",
          attachments: [
            {
              id: 504,
              type: "image",
              url: "https://picsum.photos/id/9/600/400",
              thumbnail_url: "https://picsum.photos/id/9/200/133",
              filename: "error_screenshot.png",
              size: 189440
            }
          ]
        }
      ]
    },

    {
      room: {
        id: 12458,
        name: "Product A",
        type: "group",
        image_url: "https://picsum.photos/id/237/200/300",
        created_at: "2024-01-15T19:00:00Z"
      },
      participants: [
        {
          id: "admin@mail.com",
          name: "Admin",
          email: "admin@mail.com",
          avatar_url: "https://picsum.photos/id/10/40/40",
          role: "admin"
        },
        {
          id: "agent@mail.com",
          name: "Agent A",
          email: "agent@mail.com",
          avatar_url: "https://picsum.photos/id/11/40/40",
          role: "agent"
        },
        {
          id: "customer@mail.com",
          name: "King Customer",
          email: "customer@mail.com",
          avatar_url: "https://picsum.photos/id/12/40/40",
          role: "member"
        }
      ],
      messages: [
        {
          id: 885512,
          sender_id: "customer@mail.com",
          message: "Selamat malam",
          type: "text",
          created_at: "2024-01-15T19:01:00Z",
          attachments: []
        },
        {
          id: 885513,
          sender_id: "agent@mail.com",
          message: "Malam",
          type: "text",
          created_at: "2024-01-15T19:02:00Z",
          attachments: []
        },
        {
          id: 885514,
          sender_id: "agent@mail.com",
          message: "Ada yang bisa saya bantu?",
          type: "text",
          created_at: "2024-01-15T19:03:00Z",
          attachments: []
        },
        {
          id: 885515,
          sender_id: "customer@mail.com",
          message: "Saya ingin mengirimkan bukti pembayaran, karena diaplikasi selalu gagal",
          type: "text",
          created_at: "2024-01-15T19:04:00Z",
          attachments: []
        },
        {
          id: 885516,
          sender_id: "agent@mail.com",
          message: "Baik, silahkan kirimkan lampiran bukti pembayarannya",
          type: "text",
          created_at: "2024-01-15T19:05:00Z",
          attachments: []
        }
      ]
    }
  ];

export default sampleChatData;