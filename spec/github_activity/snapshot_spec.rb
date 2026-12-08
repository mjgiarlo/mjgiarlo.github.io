# frozen_string_literal: true

require "date"
require "github_activity/snapshot"

RSpec.describe GithubActivity::Snapshot do
  subject(:snapshot) { described_class.from_response(response, today: today) }

  let(:today) { Date.new(2026, 12, 8) }
  let(:calendar_days) do
    [
      ["2026-12-01", 1], ["2026-12-02", 3], ["2026-12-03", 0], ["2026-12-04", 12],
      ["2026-12-05", 0], ["2026-12-06", 5], ["2026-12-07", 7], ["2026-12-08", 0]
    ]
  end
  let(:response) do
    {
      "data" => {
        "user" => {
          "contributionsCollection" => {
            "totalCommitContributions" => 14,
            "totalPullRequestContributions" => 4,
            "totalPullRequestReviewContributions" => 9,
            "commitContributionsByRepository" => by_repository(
              ["mjgiarlo/mjgiarlo.github.io", 13], ["sul-dlss/hungry-hungry-hippo", 1], ["sul-dlss/secret", 50, true]
            ),
            "pullRequestContributionsByRepository" => by_repository(
              ["sul-dlss/argo-b3", 1], ["sul-dlss/hungry-hungry-hippo", 1], ["sul-dlss/voids", 1], ["sul-dlss/heracles-etd", 1]
            ),
            "pullRequestReviewContributionsByRepository" => by_repository(
              ["sul-dlss/hungry-hungry-hippo", 3], ["sul-dlss/shared_configs", 2], ["sul-dlss/argo-b3", 1],
              ["sul-dlss/voids", 1], ["sul-dlss/heracles-etd", 1]
            ),
            "contributionCalendar" => {
              "weeks" => [
                { "contributionDays" => calendar_days.map { |date, count| { "date" => date, "contributionCount" => count } } }
              ]
            }
          }
        }
      }
    }
  end

  describe "days" do
    it "lists the seven days ending today, oldest first, with each day's count" do
      expect(snapshot.days).to eq(
        [
          { "date" => "2026-12-02", "count" => 3 },
          { "date" => "2026-12-03", "count" => 0 },
          { "date" => "2026-12-04", "count" => 12 },
          { "date" => "2026-12-05", "count" => 0 },
          { "date" => "2026-12-06", "count" => 5 },
          { "date" => "2026-12-07", "count" => 7 },
          { "date" => "2026-12-08", "count" => 0 }
        ]
      )
    end
  end

  describe "totals" do
    it "reports the week's commits, pull requests, and reviews" do
      expect(snapshot.totals).to eq("commits" => 14, "pull_requests" => 4, "reviews" => 9)
    end
  end

  describe "repositories" do
    it "names the three busiest public repositories, ties broken by name, and never a private one" do
      expect(snapshot.repositories).to eq(
        [
          { "name" => "mjgiarlo/mjgiarlo.github.io", "url" => "https://github.com/mjgiarlo/mjgiarlo.github.io", "count" => 13 },
          { "name" => "sul-dlss/hungry-hungry-hippo", "url" => "https://github.com/sul-dlss/hungry-hungry-hippo", "count" => 5 },
          { "name" => "sul-dlss/argo-b3", "url" => "https://github.com/sul-dlss/argo-b3", "count" => 2 }
        ]
      )
    end
  end

  describe "quiet?" do
    it "is false when there was activity during the week" do
      expect(snapshot).not_to be_quiet
    end

    context "when there were no contributions all week" do
      let(:calendar_days) { (1..8).map { |day| [format("2026-12-%02d", day), 0] } }

      it "is true" do
        expect(snapshot).to be_quiet
      end
    end
  end

  describe "to_h" do
    it "gives the data the home-page tile renders" do
      expect(snapshot.to_h(generated_at: Time.utc(2026, 12, 8, 4, 10))).to eq(
        "generated_at" => "2026-12-08T04:10:00Z",
        "quiet" => false,
        "days" => [
          { "date" => "2026-12-02", "count" => 3 }, { "date" => "2026-12-03", "count" => 0 },
          { "date" => "2026-12-04", "count" => 12 }, { "date" => "2026-12-05", "count" => 0 },
          { "date" => "2026-12-06", "count" => 5 }, { "date" => "2026-12-07", "count" => 7 },
          { "date" => "2026-12-08", "count" => 0 }
        ],
        "totals" => { "commits" => 14, "pull_requests" => 4, "reviews" => 9 },
        "repositories" => [
          { "name" => "mjgiarlo/mjgiarlo.github.io", "url" => "https://github.com/mjgiarlo/mjgiarlo.github.io", "count" => 13 },
          { "name" => "sul-dlss/hungry-hungry-hippo", "url" => "https://github.com/sul-dlss/hungry-hungry-hippo", "count" => 5 },
          { "name" => "sul-dlss/argo-b3", "url" => "https://github.com/sul-dlss/argo-b3", "count" => 2 }
        ]
      )
    end
  end

  def by_repository(*entries)
    entries.map do |name, count, private_repo = false|
      {
        "repository" => { "nameWithOwner" => name, "url" => "https://github.com/#{name}", "isPrivate" => private_repo },
        "contributions" => { "totalCount" => count }
      }
    end
  end
end
