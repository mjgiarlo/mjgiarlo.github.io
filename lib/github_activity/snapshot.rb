# frozen_string_literal: true

require "date"

module GithubActivity
  # A week of GitHub activity, built from a contributionsCollection response.
  class Snapshot
    DAYS = 7
    TOTALS = {
      "commits" => "totalCommitContributions",
      "pull_requests" => "totalPullRequestContributions",
      "reviews" => "totalPullRequestReviewContributions"
    }.freeze
    BY_REPOSITORY = %w[
      commitContributionsByRepository
      pullRequestContributionsByRepository
      pullRequestReviewContributionsByRepository
    ].freeze
    TOP_REPOSITORIES = 3

    def self.from_response(response, today:)
      new(response.dig("data", "user", "contributionsCollection"), today: today)
    end

    def initialize(collection, today:)
      @collection = collection
      @today = today
    end

    def days
      window.map { |date| { "date" => date.iso8601, "count" => counts_by_date.fetch(date.iso8601, 0) } }
    end

    def totals
      TOTALS.transform_values { |field| collection.fetch(field) }
    end

    def quiet?
      days.all? { |day| day["count"].zero? }
    end

    def to_h(generated_at:)
      {
        "generated_at" => generated_at.utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "quiet" => quiet?,
        "days" => days,
        "totals" => totals,
        "repositories" => repositories
      }
    end

    def repositories
      public_repository_counts
        .sort_by { |name, entry| [-entry["count"], name] }
        .first(TOP_REPOSITORIES)
        .map { |name, entry| { "name" => name, "url" => entry["url"], "count" => entry["count"] } }
    end

    private

    def public_repository_counts
      BY_REPOSITORY.flat_map { |field| collection.fetch(field) }
                   .reject { |entry| entry.dig("repository", "isPrivate") }
                   .each_with_object({}) { |entry, counts| tally(counts, entry) }
    end

    def tally(counts, entry)
      repository = entry["repository"]
      counts[repository["nameWithOwner"]] ||= { "url" => repository["url"], "count" => 0 }
      counts[repository["nameWithOwner"]]["count"] += entry.dig("contributions", "totalCount")
    end

    attr_reader :collection, :today

    def window
      (today - (DAYS - 1))..today
    end

    def counts_by_date
      @counts_by_date ||= collection.dig("contributionCalendar", "weeks")
                                    .flat_map { |week| week["contributionDays"] }
                                    .to_h { |day| [day["date"], day["contributionCount"]] }
    end
  end
end
