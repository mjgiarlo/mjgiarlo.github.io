# frozen_string_literal: true

require "github_activity/client"

RSpec.describe GithubActivity::Client do
  subject(:client) { described_class.new(token: "secret-token") }

  let(:http) { instance_double(Net::HTTP) }
  let(:response) { Net::HTTPOK.new("1.1", "200", "OK") }
  let(:body) { '{"data":{"user":null}}' }

  before do
    allow(response).to receive(:body).and_return(body)
    allow(http).to receive(:request).and_return(response)
    allow(Net::HTTP).to receive(:start).and_yield(http)
  end

  describe "#query" do
    it "posts the query and variables to GitHub's GraphQL endpoint with the token" do
      client.query("query { viewer { login } }", { "login" => "mjgiarlo" })

      expect(http).to have_received(:request) do |request|
        expect(request["Authorization"]).to eq("Bearer secret-token")
        expect(JSON.parse(request.body)).to eq("query" => "query { viewer { login } }",
                                                "variables" => { "login" => "mjgiarlo" })
      end
    end

    it "connects over TLS with timeouts" do
      client.query("query { viewer { login } }", {})

      expect(Net::HTTP).to have_received(:start)
        .with("api.github.com", 443, hash_including(use_ssl: true, open_timeout: 15, read_timeout: 15))
    end

    it "returns the parsed response" do
      expect(client.query("query { viewer { login } }", {})).to eq("data" => { "user" => nil })
    end

    context "when GitHub answers with an HTTP error" do
      let(:response) { Net::HTTPUnauthorized.new("1.1", "401", "Unauthorized") }

      it "raises a fetch error with the status" do
        expect { client.query("query { viewer { login } }", {}) }
          .to raise_error(GithubActivity::FetchError, /HTTP 401/)
      end
    end

    context "when GitHub can't be reached" do
      before { allow(Net::HTTP).to receive(:start).and_raise(Net::OpenTimeout, "execution expired") }

      it "raises a fetch error naming the network failure" do
        expect { client.query("query { viewer { login } }", {}) }
          .to raise_error(GithubActivity::FetchError, /Could not reach the GitHub API: Net::OpenTimeout/)
      end
    end

    context "when the response isn't JSON" do
      let(:body) { "<html>oops</html>" }

      it "raises a fetch error" do
        expect { client.query("query { viewer { login } }", {}) }
          .to raise_error(GithubActivity::FetchError, /invalid JSON/)
      end
    end
  end
end
