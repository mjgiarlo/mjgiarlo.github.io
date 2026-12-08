# frozen_string_literal: true

require "date"
require "github_activity/client"
require "github_activity/fetcher"

RSpec.describe GithubActivity::Fetcher do
  subject(:fetcher) { described_class.new(client: client, login: "mjgiarlo") }

  let(:client) { instance_double(GithubActivity::Client) }
  let(:today) { Date.new(2026, 12, 8) }
  let(:response) do
    {
      "data" => {
        "user" => {
          "contributionsCollection" => {
            "totalCommitContributions" => 2,
            "totalPullRequestContributions" => 0,
            "totalPullRequestReviewContributions" => 0,
            "commitContributionsByRepository" => [],
            "pullRequestContributionsByRepository" => [],
            "pullRequestReviewContributionsByRepository" => [],
            "contributionCalendar" => {
              "weeks" => [{ "contributionDays" => [{ "date" => "2026-12-08", "contributionCount" => 2 }] }]
            }
          }
        }
      }
    }
  end

  describe "#call" do
    it "asks for the user's contributions over the seven UTC days ending today" do
      allow(client).to receive(:query).and_return(response)

      fetcher.call(today: today)

      expect(client).to have_received(:query).with(
        a_string_including("contributionsCollection"),
        { "login" => "mjgiarlo", "from" => "2026-12-02T00:00:00Z", "to" => "2026-12-08T23:59:59Z" }
      )
    end

    it "returns a snapshot of the response" do
      allow(client).to receive(:query).and_return(response)

      expect(fetcher.call(today: today).totals).to eq("commits" => 2, "pull_requests" => 0, "reviews" => 0)
    end

    context "when GitHub reports query errors" do
      let(:response) do
        { "data" => nil, "errors" => [{ "type" => "FORBIDDEN", "message" => "Resource not accessible by integration" }] }
      end

      it "raises a fetch error carrying GitHub's message" do
        allow(client).to receive(:query).and_return(response)

        expect { fetcher.call(today: today) }
          .to raise_error(GithubActivity::FetchError, /Resource not accessible by integration/)
      end
    end

    context "when the user does not exist" do
      let(:response) { { "data" => { "user" => nil } } }

      it "raises a fetch error naming the login" do
        allow(client).to receive(:query).and_return(response)

        expect { fetcher.call(today: today) }.to raise_error(GithubActivity::FetchError, /mjgiarlo/)
      end
    end
  end
end
