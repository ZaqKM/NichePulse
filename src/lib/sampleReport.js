const MEDIAN = 52500;
const THIRD = MEDIAN / 3;

const RAW = [
  ["YT_SAMPLE_01", "The Library of Alexandria Didn't Burn the Way You Think", 15800, "2026-10-30T14:00:00Z", false],
  ["YT_SAMPLE_02", "Why Nobody Can Explain the Voynich Manuscript", 9600, "2026-10-31T14:00:00Z", false],
  ["YT_SAMPLE_03", "The Bronze Age Collapse in 12 Minutes", 12400, "2026-11-01T14:00:00Z", false],
  ["YT_SAMPLE_04", "This 3,000-Year-Old Map Should Not Exist", 33000, "2026-11-01T18:00:00Z", false],
  ["YT_SAMPLE_05", "The City That Vanished From Every Record", 39800, "2026-11-02T14:00:00Z", false],
  ["YT_SAMPLE_06", "Who Built the Antikythera Mechanism?", 40200, "2026-11-02T18:00:00Z", false],
  ["YT_SAMPLE_07", "The Man Who Solved the Indus Script (Maybe)", 44200, "2026-11-03T14:00:00Z", false],
  ["YT_SAMPLE_08", "The First Writing System, ft. @QuietHistorian", 48000, "2026-11-03T18:00:00Z", true],
  ["YT_SAMPLE_09", "The Sea Peoples Were Not Who You Think", 48200, "2026-11-04T14:00:00Z", false],
  ["YT_SAMPLE_10", "The Lost Roman Legion of China", 51000, "2026-11-04T18:00:00Z", false],
  ["YT_SAMPLE_11", "Egypt's Forgotten Capital, ft. @ArchiveDeep", 54000, "2026-11-05T14:00:00Z", true],
  ["YT_SAMPLE_12", "Göbekli Tepe Predates Agriculture", 56000, "2026-11-05T18:00:00Z", false],
  ["YT_SAMPLE_13", "The Green Sahara Had Cities", 61000, "2026-11-06T14:00:00Z", false],
  ["YT_SAMPLE_14", "Mapping Atlantis, ft. @OldMapsOnly", 61500, "2026-11-06T18:00:00Z", true],
  ["YT_SAMPLE_15", "The Sahara's Disappearing Rivers", 71000, "2026-11-07T14:00:00Z", false],
  ["YT_SAMPLE_16", "Sumerians Invented Bureaucracy First", 72000, "2026-11-07T18:00:00Z", false],
  ["YT_SAMPLE_17", "Every Flood Myth Is the Same Myth", 82000, "2026-11-08T14:00:00Z", false],
  ["YT_SAMPLE_18", "The 4,000-Year-Old Customer Complaint", 96000, "2026-11-08T18:00:00Z", false],
  ["YT_SAMPLE_19", "Lost Cities of the Amazon, ft. @QuietHistorian", 290000, "2026-11-09T14:00:00Z", true],
  ["YT_SAMPLE_20", "The Entire History of Writing, Explained", 380000, "2026-11-09T18:00:00Z", false],
];

export const sampleVideos = RAW.map(([video_id, title, view_count, published_at, is_collab]) => ({
  id: `sample-${video_id}`,
  video_id,
  title,
  view_count,
  published_at,
  is_collab,
  is_underperformer: view_count < THIRD,
}));

export const sampleValidation = {
  id: "sample",
  channel_url: "https://youtube.com/@deepdivearchive",
  youtube_channel_id: "UCsamplechannel",
  channel_name: "Deep Dive Archive",
  channel_handle: "@deepdivearchive",
  thumbnail_url: "",
  first_upload_date: "2026-10-30T14:00:00Z",
  channel_age_days: 11,
  age_grade: "Amazing",
  age_capped: false,
  uploads_scanned: 20,
  sample_size: 20,
  median_views: MEDIAN,
  mean_views: 78785,
  underperformer_count: 3,
  underperformer_ratio: 0.15,
  consistency_pass: true,
  is_verified: true,
  collab_video_count: 4,
  collab_ratio: 0.2,
  overall_grade: "Amazing",
  warning_flags: [
    "The channel carries a verified check-mark. Established creators rarely publish genuinely faceless content.",
    "4 of 20 recent uploads look like collabs. Those views may come from the guest's audience, not the niche.",
  ],
  created_date: "2026-11-10T20:00:00Z",
};